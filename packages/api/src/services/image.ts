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

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary);
}

/**
 * 將 base64 完整圖片切成四格
 */
export async function splitImage(base64Image: string): Promise<GridImages> {
  // Decode base64 → binary
  const binary = atob(base64Image);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  // Create ImageBitmap from blob
  const blob = new Blob([bytes], { type: "image/png" });
  const bitmap = await createImageBitmap(blob);
  const { width, height } = bitmap;
  const halfW = Math.floor(width / 2);
  const halfH = Math.floor(height / 2);

  const positions: [keyof GridImages, number, number][] = [
    ["topLeft", 0, 0],
    ["topRight", halfW, 0],
    ["bottomLeft", 0, halfH],
    ["bottomRight", halfW, halfH],
  ];

  const result = {} as GridImages;

  for (const [name, sx, sy] of positions) {
    const canvas = new OffscreenCanvas(halfW, halfH);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Failed to get 2d context");
    ctx.drawImage(bitmap, sx, sy, halfW, halfH, 0, 0, halfW, halfH);
    const outputBlob = await canvas.convertToBlob({ type: "image/png" });
    const buf = await outputBlob.arrayBuffer();
    result[name] = arrayBufferToBase64(buf);
  }

  bitmap.close();
  return result;
}
