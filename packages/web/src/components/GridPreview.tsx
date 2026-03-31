import { useState, useCallback } from "react";
import { downloadImage, downloadZip } from "../lib/download";
import { Lightbox } from "./Lightbox";

const GRID_LABELS: Record<string, string> = {
  topLeft: "左上",
  topRight: "右上",
  bottomLeft: "左下",
  bottomRight: "右下",
};

const GRID_POSITIONS = [
  "topLeft",
  "topRight",
  "bottomLeft",
  "bottomRight",
] as const;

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
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);

  const showDownloaded = useCallback((key: string) => {
    setDownloaded(key);
    setTimeout(() => setDownloaded(null), 1500);
  }, []);

  const handleDownloadFull = useCallback(() => {
    if (!result) return;
    downloadImage(result.full, `catfish-${style}-full.png`);
    showDownloaded("full");
  }, [result, style, showDownloaded]);

  const handleDownloadGrid = useCallback(
    (pos: string) => {
      if (!result) return;
      downloadImage(
        result.grids[pos as keyof typeof result.grids],
        `catfish-${style}-${pos}.png`
      );
      showDownloaded(pos);
    },
    [result, style, showDownloaded]
  );

  const handleDownloadZip = useCallback(() => {
    if (!result || zipping) return;
    setZipping(true);
    try {
      const files: Record<string, string> = {
        [`catfish-${style}-full.png`]: result.full,
      };
      for (const pos of GRID_POSITIONS) {
        files[`catfish-${style}-${pos}.png`] = result.grids[pos];
      }
      downloadZip(files, `catfish-${style}.zip`);
      showDownloaded("zip");
    } finally {
      setZipping(false);
    }
  }, [result, style, zipping, showDownloaded]);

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

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-red-200 bg-red-50 min-h-[400px]">
        <div className="text-center space-y-3 px-6">
          <p className="text-3xl">⚠️</p>
          <p className="text-sm text-red-600">{error}</p>
          <button
            onClick={onRetry}
            className="rounded-lg bg-red-500 px-4 py-2 text-sm text-white font-medium hover:bg-red-600 transition"
          >
            重新生成
          </button>
        </div>
      </div>
    );
  }

  // Empty state
  if (!result) {
    return (
      <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-gray-200 min-h-[400px]">
        <div className="text-center space-y-2 px-6">
          <p className="text-4xl">🐱🐟</p>
          <p className="text-sm text-gray-400">
            輸入描述文字並點擊生成，四格圖將在此顯示
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Full image preview - click to lightbox */}
      <button
        type="button"
        onClick={() =>
          setLightboxSrc(`data:image/png;base64,${result.full}`)
        }
        className="block w-full rounded-xl overflow-hidden shadow-lg cursor-zoom-in hover:shadow-xl transition-shadow"
      >
        <img
          src={`data:image/png;base64,${result.full}`}
          alt="四格圖完整預覽"
          className="w-full"
        />
      </button>

      {/* Grid split preview */}
      <div className="grid grid-cols-2 gap-2">
        {GRID_POSITIONS.map((pos) => (
          <div key={pos} className="relative group">
            <button
              type="button"
              onClick={() =>
                setLightboxSrc(
                  `data:image/png;base64,${result.grids[pos]}`
                )
              }
              className="block w-full rounded-lg overflow-hidden shadow cursor-zoom-in hover:shadow-md transition-shadow"
            >
              <img
                src={`data:image/png;base64,${result.grids[pos]}`}
                alt={`四格圖${GRID_LABELS[pos]}子圖`}
                className="w-full"
              />
            </button>
            <button
              onClick={() => handleDownloadGrid(pos)}
              aria-label={`下載${GRID_LABELS[pos]}子圖`}
              className="absolute top-1 right-1 rounded bg-white/80 px-1.5 py-0.5 text-xs text-gray-600
                         opacity-0 group-hover:opacity-100 hover:bg-white transition"
            >
              {downloaded === pos ? "✓" : "↓"}
            </button>
          </div>
        ))}
      </div>

      {/* Download buttons */}
      <div className="flex flex-col sm:flex-row gap-2">
        <button
          onClick={handleDownloadFull}
          aria-label={`下載完整四格圖（catfish-${style}-full.png）`}
          className="flex-1 rounded-lg bg-green-500 py-2 text-white text-sm font-medium hover:bg-green-600 transition"
        >
          {downloaded === "full" ? "✓ 已下載" : "📥 下載完整圖"}
        </button>
        <button
          onClick={handleDownloadZip}
          disabled={zipping}
          aria-label="打包下載全部 5 張圖片"
          aria-busy={zipping}
          className="flex-1 rounded-lg bg-blue-500 py-2 text-white text-sm font-medium hover:bg-blue-600
                     disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {zipping
            ? "打包中..."
            : downloaded === "zip"
              ? "✓ 已下載"
              : "📦 ZIP 打包下載"}
        </button>
      </div>

      {/* Lightbox */}
      {lightboxSrc && (
        <Lightbox
          src={lightboxSrc}
          alt="貓魚四格圖完整預覽"
          onClose={() => setLightboxSrc(null)}
        />
      )}
    </div>
  );
}
