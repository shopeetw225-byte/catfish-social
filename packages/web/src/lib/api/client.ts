const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/$/, "");

function resolveBaseUrl(baseUrl: string): string {
  if (!baseUrl) {
    return "";
  }

  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error("VITE_API_URL 格式錯誤，請使用完整 URL（例如 https://api.example.com）");
  }

  if (import.meta.env.PROD && parsed.protocol !== "https:") {
    throw new Error("正式環境的 VITE_API_URL 必須使用 HTTPS");
  }

  return parsed.origin;
}

const API_BASE_ORIGIN = resolveBaseUrl(API_BASE_URL);

export class ApiError extends Error {
  status: number;
  payload: unknown;
  rawMessage: string | null;

  constructor(
    message: string,
    status: number,
    payload: unknown,
    rawMessage: string | null
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
    this.rawMessage = rawMessage;
  }
}

function resolveUrl(path: string): string {
  if (/^https?:\/\//.test(path)) {
    throw new Error("apiRequest 僅允許相對路徑，請勿直接傳入絕對 URL");
  }
  if (!path.startsWith("/")) {
    return API_BASE_ORIGIN ? `${API_BASE_ORIGIN}/${path}` : `/${path}`;
  }
  return API_BASE_ORIGIN ? `${API_BASE_ORIGIN}${path}` : path;
}

function extractErrorMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }
  const errorValue = (payload as Record<string, unknown>).error;
  return typeof errorValue === "string" ? errorValue : null;
}

function mapErrorMessage(status: number, rawMessage: string | null): string {
  switch (status) {
    case 400:
      return "請求參數有誤，請檢查輸入內容";
    case 401:
      return rawMessage === "invalid credentials"
        ? "帳號或密碼錯誤"
        : "登入狀態已失效，請重新登入";
    case 403:
      return "你沒有執行此操作的權限";
    case 404:
      return "找不到對應的資源";
    case 409:
      return "此 Email 已註冊，請直接登入";
    case 422:
      return "內容不符合生成要求，請調整後再試";
    case 429:
      return "操作太頻繁，請稍後再試";
    case 500:
      return "伺服器發生錯誤，請稍後再試";
    case 503:
      return "服務暫時不可用，請稍後再試";
    default:
      return rawMessage ?? "請求失敗，請稍後再試";
  }
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(resolveUrl(path), {
    ...init,
    headers,
    credentials: "include",
  });

  const contentType = response.headers.get("content-type") ?? "";
  let payload: unknown = null;

  if (contentType.includes("application/json")) {
    payload = await response.json().catch(() => null);
  } else if (response.status !== 204) {
    const text = await response.text();
    payload = text.length > 0 ? text : null;
  }

  if (!response.ok) {
    const rawMessage = extractErrorMessage(payload);
    throw new ApiError(
      mapErrorMessage(response.status, rawMessage),
      response.status,
      payload,
      rawMessage
    );
  }

  return payload as T;
}
