// Shrinking a photo in the browser before it goes anywhere.
//
// Same technique the Creatives page already uses (see
// creative-request-form.tsx) for the same two reasons: a phone camera's
// 4-8MB original is slow to upload on a mobile connection, and the model
// reads everything it needs at a fraction of that resolution — nothing is
// gained by sending more, and a server action's request body has a ceiling
// this would otherwise blow past.

const MAX_EDGE = 1536;
const JPEG_QUALITY = 0.85;

export function downscaleToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read that file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That file isn't an image we can read."));
      img.onload = () => {
        const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Couldn't process that image."));

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * The file's own bytes as a data URL, untouched, when it's a PNG, JPEG or
 * WEBP small enough for the upload limit; otherwise null (the caller shrinks
 * it instead). For a customer's finished ad, which should be saved as made.
 */
export const ORIGINAL_MAX_BYTES = 2_500_000;
export function originalDataUrl(file: File): Promise<string | null> {
  if (file.size > ORIGINAL_MAX_BYTES || !/^image\/(png|jpeg|webp)$/.test(file.type)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve(null);
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
  });
}
