import { useEffect, useRef, useCallback } from "react";

interface Props {
  src: string;
  alt: string;
  downloadLabel: string;
  onDownload: () => void;
  onClose: () => void;
}

export function Lightbox({
  src,
  alt,
  downloadLabel,
  onDownload,
  onClose,
}: Props) {
  const downloadRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    downloadRef.current?.focus();
    return () => {
      previouslyFocused?.focus();
    };
  }, []);

  // Document-level ESC listener so closing works even when focus escapes
  // the overlay (e.g. after download triggers an <a> click in WebKit).
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [onClose]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") return; // handled by document listener
      if (e.key === "Tab") {
        e.preventDefault();
        if (e.shiftKey) {
          if (document.activeElement === downloadRef.current) {
            closeRef.current?.focus();
          } else {
            downloadRef.current?.focus();
          }
          return;
        }
        if (document.activeElement === closeRef.current) {
          downloadRef.current?.focus();
        } else {
          closeRef.current?.focus();
        }
      }
    },
    []
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-black/45 px-2 py-1 backdrop-blur-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={downloadRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDownload();
          }}
          aria-label={downloadLabel}
          className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-warm-900 hover:bg-white transition"
        >
          ⬇ 下載
        </button>
        <button
          ref={closeRef}
          type="button"
          aria-label="關閉預覽"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="rounded-full bg-black/40 px-3 py-1.5 text-xs font-medium text-white hover:bg-black/60 transition"
        >
          ✕ 關閉
        </button>
      </div>
      <img
        src={src}
        alt={alt}
        className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/45 px-3 py-1 text-xs text-white/90 backdrop-blur-sm">
        按 <kbd className="rounded bg-white/20 px-1 py-0.5 text-[10px]">ESC</kbd>{" "}
        關閉預覽
      </p>
    </div>
  );
}
