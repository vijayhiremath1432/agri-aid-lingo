import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Downscales and compresses an image file or base64 data URL
 * to max dimension (default 1280px) and JPEG quality (0.82)
 * to ensure fast mobile uploads, low bandwidth consumption, and avoid payload-too-large errors.
 */
export async function optimizeCropImage(
  fileOrBase64: File | string,
  maxDimension = 1024,
  quality = 0.75
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(typeof fileOrBase64 === "string" ? fileOrBase64 : "");
        return;
      }

      // Draw with smooth quality
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);
      let compressedDataUrl = canvas.toDataURL("image/jpeg", quality);

      // Adaptive second pass: if payload is still > 1MB, downscale slightly to guarantee fast transport
      if (compressedDataUrl.length > 1024 * 1024 && width > 640 && height > 640) {
        const secondCanvas = document.createElement("canvas");
        const w2 = Math.round(width * 0.75);
        const h2 = Math.round(height * 0.75);
        secondCanvas.width = w2;
        secondCanvas.height = h2;
        const ctx2 = secondCanvas.getContext("2d");
        if (ctx2) {
          ctx2.imageSmoothingEnabled = true;
          ctx2.imageSmoothingQuality = "high";
          ctx2.drawImage(canvas, 0, 0, w2, h2);
          compressedDataUrl = secondCanvas.toDataURL("image/jpeg", 0.65);
        }
      }

      resolve(compressedDataUrl);
    };

    img.onerror = () => reject(new Error("Unable to decode image file"));

    if (typeof fileOrBase64 === "string") {
      img.src = fileOrBase64;
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = (e.target?.result as string) || "";
      };
      reader.onerror = reject;
      reader.readAsDataURL(fileOrBase64);
    }
  });
}

