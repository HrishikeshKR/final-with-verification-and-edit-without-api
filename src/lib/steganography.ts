// LSB Steganography: encode/decode metadata into image pixel data

const DELIMITER = "###END###";

function textToBinary(text: string): string {
  return Array.from(new TextEncoder().encode(text))
    .map((byte) => byte.toString(2).padStart(8, "0"))
    .join("");
}

function binaryToText(binary: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < binary.length; i += 8) {
    const byte = binary.slice(i, i + 8);
    if (byte.length === 8) bytes.push(parseInt(byte, 2));
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}

export interface ImageMetadata {
  userName: string;
  prompt: string;
  aiModel: string;
  timestamp: string;
}

import { encryptAES256, decryptAES256, sha256 } from "./crypto";

// Number of redundant copies to store metadata across image
const REDUNDANCY_COUNT = 4;

export async function encodeMetadata(
  canvas: HTMLCanvasElement,
  metadata: ImageMetadata,
  password: string
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Cannot get canvas context");

  const plain = JSON.stringify(metadata);
  const hash = await sha256(plain);
  const cipher = await encryptAES256(plain, password);
  const envelope = JSON.stringify({ hash, cipher });
  const payload = envelope + DELIMITER;

  const binary = textToBinary(payload);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;

  // Calculate available bit capacity (RGB channels only, skip alpha)
  const capacity = Math.floor((pixels.length / 4) * 3);
  const requiredCapacity = binary.length * REDUNDANCY_COUNT;

  if (requiredCapacity > capacity) {
    throw new Error(
      `Image too small: needs ${requiredCapacity} bits for ${REDUNDANCY_COUNT} copies, has ${capacity}`
    );
  }

  // Embed REDUNDANCY_COUNT copies at different offsets to survive localized tampering
  const chunkSize = Math.floor(capacity / REDUNDANCY_COUNT);
  for (let copy = 0; copy < REDUNDANCY_COUNT; copy++) {
    const startOffset = copy * chunkSize;
    let bitIndex = 0;
    let pixelIndex = 0;

    // Find the first pixel position based on offset (skip alpha channels)
    let currentBit = 0;
    for (let i = 0; i < pixels.length; i++) {
      if (i % 4 === 3) continue; // skip alpha
      if (currentBit === startOffset) {
        pixelIndex = i;
        break;
      }
      currentBit++;
    }

    // Embed this copy
    for (let i = pixelIndex; i < pixels.length && bitIndex < binary.length; i++) {
      if (i % 4 === 3) continue; // skip alpha channel
      pixels[i] = (pixels[i] & 0xfe) | parseInt(binary[bitIndex], 10);
      bitIndex++;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

export async function decodeMetadata(
  canvas: HTMLCanvasElement,
  password: string
): Promise<{
  metadata: ImageMetadata | null;
  valid: boolean;
  integrityStatus: "valid" | "tampered" | "corrupted" | "not_found";
  copiesVerified: number;
} | null> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;
  const capacity = Math.floor((pixels.length / 4) * 3);
  const chunkSize = Math.floor(capacity / REDUNDANCY_COUNT);

  let foundCount = 0;
  let validCount = 0;
  let decryptedMetadata: ImageMetadata | null = null;

  // Try to decode from each redundant copy
  for (let copy = 0; copy < REDUNDANCY_COUNT; copy++) {
    try {
      const startOffset = copy * chunkSize;
      let binary = "";
      let currentBit = 0;

      // Extract bits starting at this copy's offset, read up to chunkSize bits
      for (let i = 0; i < pixels.length && binary.length < chunkSize; i++) {
        if (i % 4 === 3) continue; // skip alpha
        if (currentBit >= startOffset) {
          binary += (pixels[i] & 1).toString();
        }
        currentBit++;
      }

      // Check if we have the delimiter in our extracted binary
      const text = binaryToText(binary);
      const delimiterIndex = text.indexOf(DELIMITER);
      if (delimiterIndex === -1) continue;

      const envelopeText = text.slice(0, delimiterIndex);
      const parsed = JSON.parse(envelopeText) as { hash: string; cipher: string };
      const decrypted = await decryptAES256(parsed.cipher, password);
      const computed = await sha256(decrypted);

      if (computed === parsed.hash) {
        foundCount++;
        validCount++;
        if (!decryptedMetadata) {
          decryptedMetadata = JSON.parse(decrypted);
        }
      } else {
        // Found data but hash mismatch = likely corrupted
        foundCount++;
      }
    } catch {
      // This copy is unreadable or corrupted
      continue;
    }
  }

  if (foundCount === 0) {
    return {
      metadata: null,
      valid: false,
      integrityStatus: "not_found",
      copiesVerified: 0,
    };
  }

  // Determine integrity status based on how many copies verified
  let integrityStatus: "valid" | "tampered" | "corrupted" = "valid";
  if (validCount < foundCount) {
    // Some copies found but not all valid = tampered
    integrityStatus = "tampered";
  } else if (validCount < REDUNDANCY_COUNT) {
    // Some copies missing or unreadable = likely tampered
    integrityStatus = "tampered";
  }

  return {
    metadata: decryptedMetadata,
    valid: validCount === REDUNDANCY_COUNT,
    integrityStatus,
    copiesVerified: validCount,
  };
}

export function loadImageToCanvas(
  file: File | Blob
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Cannot get context"));
      ctx.drawImage(img, 0, 0);
      resolve(canvas);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file instanceof Blob ? file : file);
  });
}

export function loadImageUrlToCanvas(url: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Cannot get context"));
      ctx.drawImage(img, 0, 0);
      resolve(canvas);
    };
    img.onerror = reject;
    img.src = url;
  });
}
