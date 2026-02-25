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

export function encodeMetadata(
  canvas: HTMLCanvasElement,
  metadata: ImageMetadata
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Cannot get canvas context");

  const jsonStr = JSON.stringify(metadata) + DELIMITER;
  const binary = textToBinary(jsonStr);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;

  // We use R, G, B channels (skip alpha), so capacity = pixels.length * 3/4 bits
  const capacity = Math.floor((pixels.length / 4) * 3);
  if (binary.length > capacity) {
    throw new Error("Image too small to embed metadata");
  }

  let bitIndex = 0;
  for (let i = 0; i < pixels.length && bitIndex < binary.length; i++) {
    if (i % 4 === 3) continue; // skip alpha channel
    pixels[i] = (pixels[i] & 0xfe) | parseInt(binary[bitIndex], 10);
    bitIndex++;
  }

  ctx.putImageData(imageData, 0, 0);
}

export function decodeMetadata(
  canvas: HTMLCanvasElement
): ImageMetadata | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;

  let binary = "";
  for (let i = 0; i < pixels.length; i++) {
    if (i % 4 === 3) continue;
    binary += (pixels[i] & 1).toString();
  }

  const text = binaryToText(binary);
  const delimiterIndex = text.indexOf(DELIMITER);
  if (delimiterIndex === -1) return null;

  try {
    return JSON.parse(text.slice(0, delimiterIndex));
  } catch {
    return null;
  }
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
