// Previously this module used the Hugging Face inference API to generate
// images. That dependency has been removed; now we simply create a random
// canvas in the browser and return it as a PNG blob. The prompt argument is
// ignored but still accepted for compatibility with the existing UI.

export async function generateImageFromPrompt(prompt: string): Promise<Blob> {
  const width = 512;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.floor(Math.random() * 256); // r
      data[i + 1] = Math.floor(Math.random() * 256); // g
      data[i + 2] = Math.floor(Math.random() * 256); // b
      data[i + 3] = 255; // alpha
    }
    ctx.putImageData(imageData, 0, 0);
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        // fallback should never happen but keep the promise alive
        resolve(new Blob());
      }
    }, "image/png");
  });
}
