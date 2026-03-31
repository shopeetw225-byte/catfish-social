/**
 * 圖片分割服務
 *
 * 將 Gemini 生成的完整四格圖切成四張獨立圖片
 * 使用 OffscreenCanvas（Workers 相容，需 compatibility_date >= 2024-09-02）
 */

export interface GridImages {
  topLeft: string;
  topRight: string;
  bottomLeft: string;
  bottomRight: string;
}

type ImageMimeType = "image/png" | "image/jpeg";

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary);
}

function detectMimeType(bytes: Uint8Array): ImageMimeType {
  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png";
  }
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  throw new Error("splitImage: unsupported image format (expected PNG or JPEG)");
}

/**
 * 將 base64 完整圖片切成四格
 */
export async function splitImage(base64Image: string): Promise<GridImages> {
  if (!base64Image || typeof base64Image !== "string") {
    throw new Error("splitImage: base64Image is required");
  }

  let binary: string;
  try {
    binary = atob(base64Image);
  } catch {
    throw new Error("splitImage: invalid base64 input");
  }

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  if (bytes.length < 8) {
    throw new Error("splitImage: image data too small");
  }

  const mimeType = detectMimeType(bytes);

  const blob = new Blob([bytes], { type: mimeType });
  const bitmap = await createImageBitmap(blob);

  try {
    const { width, height } = bitmap;

    if (width < 2 || height < 2) {
      throw new Error("splitImage: image too small to split (minimum 2x2)");
    }

    const halfW = Math.floor(width / 2);
    const halfH = Math.floor(height / 2);
    const rightW = width - halfW;
    const bottomH = height - halfH;

    const positions: [keyof GridImages, number, number, number, number][] = [
      ["topLeft", 0, 0, halfW, halfH],
      ["topRight", halfW, 0, rightW, halfH],
      ["bottomLeft", 0, halfH, halfW, bottomH],
      ["bottomRight", halfW, halfH, rightW, bottomH],
    ];

    const result = {} as GridImages;

    for (const [name, sx, sy, w, h] of positions) {
      const canvas = new OffscreenCanvas(w, h);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("splitImage: failed to get 2d context");
      ctx.drawImage(bitmap, sx, sy, w, h, 0, 0, w, h);
      const outputBlob = await canvas.convertToBlob({ type: mimeType });
      const buf = await outputBlob.arrayBuffer();
      result[name] = arrayBufferToBase64(buf);
    }

    return result;
  } finally {
    bitmap.close();
  }
}
