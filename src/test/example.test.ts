import { describe, it, expect } from "vitest";
import { sha256, encryptAES256, decryptAES256 } from "../lib/crypto";
import { encodeMetadata, decodeMetadata, type ImageMetadata } from "../lib/steganography";

// simple helper to run async in tests
const run = async (fn: () => Promise<void>) => await fn();

describe("crypto utilities", () => {
  it("sha256 returns expected hash", async () => {
    const hash = await sha256("hello");
    expect(hash).toBe(
      "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
    );
  });

  it("encryptAES256 / decryptAES256 round-trip", async () => {
    const plaintext = "secret metadata";
    const pwd = "password123";
    const encrypted = await encryptAES256(plaintext, pwd);
    expect(typeof encrypted).toBe("string");
    const decrypted = await decryptAES256(encrypted, pwd);
    expect(decrypted).toBe(plaintext);
  });

  it("steganography encode/decode round-trip on canvas", async () => {
    // jsdom does not implement canvas getContext by default; skip if unavailable
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      console.warn("Canvas 2d context unavailable in test environment, skipping");
      return;
    }
    ctx.fillStyle = "red";
    ctx.fillRect(0, 0, 32, 32);

    const meta: ImageMetadata = {
      userName: "test",
      prompt: "hello",
      aiModel: "test-model",
      timestamp: new Date().toISOString(),
    };

    const password = "testpass";
    await encodeMetadata(canvas, meta, password);
    const decoded = await decodeMetadata(canvas, password);
    expect(decoded).not.toBeNull();
    expect(decoded?.metadata).toEqual(meta);
    expect(decoded?.valid).toBe(true);
  });
});
