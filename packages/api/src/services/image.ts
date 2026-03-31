/**
 * 圖片分割服務
 *
 * 將 Gemini 生成的完整四格圖切成四張獨立圖片
 * 使用純 ArrayBuffer 操作，不依賴 Node.js 原生模組（Workers 相容）
 */

export interface GridImages {
  topLeft: string;
  topRight: string;
  bottomLeft: string;
  bottomRight: string;
}

/**
 * 將 base64 完整圖片切成四格
 * TODO: 實作 PNG 裁切邏輯（Workers 環境需用 WebAssembly 或 Canvas API）
 */
export async function splitImage(base64Image: string): Promise<GridImages> {
  // TODO: implement image splitting
  // Options:
  // 1. Use @cf/image-utils WASM module
  // 2. Use OffscreenCanvas (Workers support)
  // 3. Return full image for now, split on frontend
  return {
    topLeft: base64Image,
    topRight: base64Image,
    bottomLeft: base64Image,
    bottomRight: base64Image,
  };
}
