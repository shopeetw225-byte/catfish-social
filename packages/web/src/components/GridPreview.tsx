import { useState, useCallback, useEffect, useRef } from "react";
import { downloadImage, downloadZip } from "../lib/download";
import { Lightbox } from "./Lightbox";

const GRID_ITEMS = [
  { key: "topLeft", label: "左上", arrow: "↖" },
  { key: "topRight", label: "右上", arrow: "↗" },
  { key: "bottomLeft", label: "左下", arrow: "↙" },
  { key: "bottomRight", label: "右下", arrow: "↘" },
] as const;
type GridPosition = (typeof GRID_ITEMS)[number]["key"];
type DownloadKey = "full" | "zip" | "lightbox" | GridPosition;

interface LightboxState {
  src: string;
  base64: string;
  alt: string;
  filename: string;
}

interface Props {
  result: {
    full: string;
    grids: {
      topLeft: string;
      topRight: string;
      bottomLeft: string;
      bottomRight: string;
    };
  } | null;
  loading: boolean;
  style: string;
  error: string | null;
  onRetry: () => void;
}

export function GridPreview({
  result,
  loading,
  style,
  error,
  onRetry,
}: Props) {
  const [lightboxState, setLightboxState] = useState<LightboxState | null>(
    null
  );
  const [downloaded, setDownloaded] = useState<DownloadKey | null>(null);
  const [downloading, setDownloading] = useState<DownloadKey | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const isDownloading = useCallback(
    (key: DownloadKey) => downloading === key,
    [downloading]
  );

  useEffect(() => {
    if (!error) return;
    setToastMessage(error);
  }, [error]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    []
  );

  const showDownloaded = useCallback((key: DownloadKey) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setDownloaded(key);
    timerRef.current = window.setTimeout(() => setDownloaded(null), 1500);
  }, []);

  const runDownload = useCallback(
    async (key: DownloadKey, action: () => void) => {
      if (downloading !== null) return;
      setDownloading(key);
      try {
        // Yield one tick so "下載中" state can paint before heavy work.
        await new Promise((resolve) => window.setTimeout(resolve, 0));
        action();
        showDownloaded(key);
      } catch {
        setToastMessage("下載失敗，請稍後再試");
      } finally {
        setDownloading(null);
      }
    },
    [downloading, showDownloaded]
  );

  const openLightbox = useCallback(
    (base64: string, alt: string, filename: string) => {
      setLightboxState({
        src: `data:image/png;base64,${base64}`,
        base64,
        alt,
        filename,
      });
    },
    []
  );

  const handleDownloadFull = useCallback(async () => {
    if (!result) return;
    await runDownload("full", () =>
      downloadImage(result.full, `catfish-${style}-full.png`)
    );
  }, [result, style, runDownload]);

  const handleDownloadGrid = useCallback(
    async (pos: GridPosition) => {
      if (!result) return;
      await runDownload(pos, () =>
        downloadImage(result.grids[pos], `catfish-${style}-${pos}.png`)
      );
    },
    [result, style, runDownload]
  );

  const handleDownloadZip = useCallback(async () => {
    if (!result) return;
    await runDownload("zip", () => {
      const files: Record<string, string> = {
        [`catfish-${style}-full.png`]: result.full,
      };
      for (const item of GRID_ITEMS) {
        files[`catfish-${style}-${item.key}.png`] = result.grids[item.key];
      }
      downloadZip(files, `catfish-${style}.zip`);
    });
  }, [result, style, runDownload]);

  const handleLightboxDownload = useCallback(async () => {
    if (!lightboxState) return;
    await runDownload("lightbox", () =>
      downloadImage(lightboxState.base64, lightboxState.filename)
    );
  }, [lightboxState, runDownload]);

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-gray-200 min-h-[400px]">
        <div className="text-center space-y-3">
          <div className="animate-spin text-4xl">🐟</div>
          <p className="text-sm text-gray-500">AI 正在生成四格圖...</p>
        </div>
      </div>
    );
  }

  // Empty state
  if (!result) {
    return (
      <>
        <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-gray-200 min-h-[400px]">
          <div className="text-center space-y-2 px-6">
            <p className="text-4xl">🐱🐟</p>
            <p className="text-sm text-gray-400">
              輸入描述文字並點擊生成，四格圖將在此顯示
            </p>
          </div>
        </div>
        {toastMessage && (
          <div
            role="alert"
            className="fixed right-4 bottom-4 z-50 w-[min(90vw,360px)] rounded-xl border border-red-200 bg-white p-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-red-700">{toastMessage}</p>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                aria-label="關閉錯誤通知"
                className="rounded px-1 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            {error && (
              <button
                type="button"
                onClick={() => {
                  setToastMessage(null);
                  onRetry();
                }}
                className="mt-3 rounded-md bg-red-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-600 transition"
              >
                重試
              </button>
            )}
          </div>
        )}
      </>
    );
  }

  const downloadBusy = downloading !== null;

  return (
    <>
      <div className="space-y-4">
        {/* Full image preview - click to lightbox */}
        <button
          type="button"
          onClick={() =>
            openLightbox(
              result.full,
              "四格圖完整預覽",
              `catfish-${style}-full.png`
            )
          }
          className="block w-full rounded-xl overflow-hidden shadow-lg cursor-zoom-in hover:shadow-xl transition-shadow"
        >
          <img
            src={`data:image/png;base64,${result.full}`}
            alt="四格圖完整預覽"
            className="w-full"
            onError={() => setToastMessage("圖片載入失敗，請重新生成")}
          />
        </button>

        {/* Grid split preview */}
        <div className="grid grid-cols-2 gap-2">
          {GRID_ITEMS.map((item) => (
            <div key={item.key} className="relative">
              <button
                type="button"
                onClick={() =>
                  openLightbox(
                    result.grids[item.key],
                    `四格圖${item.label}子圖預覽`,
                    `catfish-${style}-${item.key}.png`
                  )
                }
                className="block w-full rounded-lg overflow-hidden shadow cursor-zoom-in hover:shadow-md transition-shadow"
              >
                <img
                  src={`data:image/png;base64,${result.grids[item.key]}`}
                  alt={`四格圖${item.label}子圖`}
                  className="w-full"
                  onError={() => setToastMessage("子圖載入失敗，請重新生成")}
                />
              </button>
              <button
                type="button"
                onClick={() => {
                  void handleDownloadGrid(item.key);
                }}
                disabled={downloadBusy}
                aria-label={`下載${item.label}子圖`}
                className="absolute top-1 right-1 inline-flex min-w-12 items-center justify-center rounded bg-white px-1.5 py-0.5 text-xs text-gray-700 shadow-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 transition"
              >
                {isDownloading(item.key)
                  ? "下載中"
                  : downloaded === item.key
                    ? "✓"
                    : item.arrow}
              </button>
            </div>
          ))}
        </div>

        {/* Download buttons */}
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => {
              void handleDownloadFull();
            }}
            disabled={downloadBusy}
            aria-label={`下載完整四格圖（catfish-${style}-full.png）`}
            className="flex-1 rounded-lg bg-green-500 py-2 text-white text-sm font-medium hover:bg-green-600 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {isDownloading("full")
              ? "下載中..."
              : downloaded === "full"
                ? "✓ 已下載"
                : "📥 下載完整圖"}
          </button>
          <button
            type="button"
            onClick={() => {
              void handleDownloadZip();
            }}
            disabled={downloadBusy}
            aria-label="打包下載全部 5 張圖片"
            aria-busy={isDownloading("zip")}
            className="flex-1 rounded-lg bg-blue-500 py-2 text-white text-sm font-medium hover:bg-blue-600 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {isDownloading("zip")
              ? "⟳ 打包中…"
              : downloaded === "zip"
                ? "✓ 已下載"
                : "📦 ZIP 打包下載"}
          </button>
        </div>

        {/* Lightbox */}
        {lightboxState && (
          <Lightbox
            src={lightboxState.src}
            alt={lightboxState.alt}
            downloadLabel={`下載 ${lightboxState.filename}`}
            onDownload={() => {
              void handleLightboxDownload();
            }}
            onClose={() => setLightboxState(null)}
          />
        )}
      </div>
      {toastMessage && (
        <div
          role="alert"
          className="fixed right-4 bottom-4 z-50 w-[min(90vw,360px)] rounded-xl border border-red-200 bg-white p-4 shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-red-700">{toastMessage}</p>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="關閉錯誤通知"
              className="rounded px-1 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          {error && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                onRetry();
              }}
              className="mt-3 rounded-md bg-red-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-600 transition"
            >
              重試
            </button>
          )}
        </div>
      )}
    </>
  );
}
