import { useState, useCallback, useRef } from "react";
import { GenerateForm } from "./components/GenerateForm";
import { GridPreview } from "./components/GridPreview";
import { StyleShowcase } from "./components/StyleShowcase";

export function App() {
  const [result, setResult] = useState<{
    full: string;
    grids: {
      topLeft: string;
      topRight: string;
      bottomLeft: string;
      bottomRight: string;
    };
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastRequest = useRef<{
    content: string;
    style: string;
    layout: string;
  } | null>(null);

  const handleGenerate = useCallback(
    async (content: string, style: string, layout: string) => {
      lastRequest.current = { content, style, layout };
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/generate/four-grid", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, style, layout }),
        });
        if (!res.ok) {
          if (res.status >= 500) {
            setError("伺服器暫時無法使用，請稍後再試");
          } else if (res.status === 422 || res.status === 400) {
            setError("輸入內容有誤，請調整後重試");
          } else {
            setError("生成失敗，請稍後再試");
          }
          return;
        }
        const data = await res.json();
        setResult(data);
      } catch {
        setError("生成時間過長或網路異常，請重試");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleRetry = useCallback(() => {
    if (lastRequest.current) {
      const { content, style, layout } = lastRequest.current;
      handleGenerate(content, style, layout);
    }
  }, [handleGenerate]);

  return (
    <div className="min-h-screen bg-warm-50 font-sans">
      <header className="bg-transparent backdrop-blur-sm">
        <div className="mx-auto max-w-5xl px-4 h-16 flex items-center gap-3">
          <span className="text-2xl">🐱🐟</span>
          <h1 className="text-xl font-extrabold text-warm-900">貓魚社群助手</h1>
          <span className="text-sm text-warm-600">AI 四格圖生成器</span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <StyleShowcase />
        <div className="grid md:grid-cols-2 gap-8">
        <GenerateForm onGenerate={handleGenerate} loading={loading} />
        <GridPreview
          result={result}
          loading={loading}
          style={lastRequest.current?.style ?? "cute"}
          error={error}
          onRetry={handleRetry}
        />
        </div>
      </main>

      <footer className="mt-auto">
        <div className="mx-auto max-w-5xl px-4 py-4 text-center text-sm text-warm-600">
          貓魚社群助手 &copy; 2026
        </div>
      </footer>
    </div>
  );
}
