/** 四格圖風格 */
export const GRID_STYLES = [
  "cute",
  "fresh",
  "warm",
  "bold",
  "minimal",
  "retro",
  "pop",
  "notion",
  "chalkboard",
] as const;

export type GridStyle = (typeof GRID_STYLES)[number];

/** 四格圖佈局 */
export const GRID_LAYOUTS = [
  "sparse",
  "balanced",
  "dense",
  "list",
  "comparison",
  "flow",
] as const;

export type GridLayout = (typeof GRID_LAYOUTS)[number];

/** 生成請求 */
export interface GenerateRequest {
  content: string;
  style?: GridStyle;
  layout?: GridLayout;
}

/** 生成結果 */
export interface GenerateResult {
  full: string; // base64
  grids: {
    topLeft: string;
    topRight: string;
    bottomLeft: string;
    bottomRight: string;
  };
  meta: {
    style: string;
    layout: string;
    generatedAt: string;
  };
}
