import { apiRequest } from "./client";

export interface GeneratePayload {
  content: string;
  style: string;
  layout: string;
}

export interface GenerateResult {
  full: string;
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
    remaining: number;
  };
}

export async function generateFourGrid(
  payload: GeneratePayload
): Promise<GenerateResult> {
  return apiRequest<GenerateResult>("/api/generate/four-grid", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
