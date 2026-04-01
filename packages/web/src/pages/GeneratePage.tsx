import { useState, useCallback, useRef } from "react";
import { GenerateForm } from "../components/GenerateForm";
import { GridPreview } from "../components/GridPreview";
import { StyleShowcase } from "../components/StyleShowcase";
import { generateFourGrid, type GenerateResult } from "../lib/api/generate";
import { ApiError } from "../lib/api/client";

export function GeneratePage() {
  const [result, setResult] = useState<GenerateResult | null>(null);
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
        const data = await generateFourGrid({ content, style, layout });
        setResult(data);
      } catch (requestError) {
        if (requestError instanceof ApiError) {
          setError(requestError.message);
        } else {
          setError("生成時間過長或網路異常，請重試");
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleRetry = useCallback(() => {
    if (!lastRequest.current) {
      return;
    }
    const { content, style, layout } = lastRequest.current;
    void handleGenerate(content, style, layout);
  }, [handleGenerate]);

  return (
    <section>
      <StyleShowcase />
      {result && (
        <div className="mb-4 rounded-[10px] border border-warm-200 bg-warm-100 px-4 py-2 text-sm text-warm-600">
          本次剩餘可用次數：<span className="font-semibold">{result.meta.remaining}</span>
        </div>
      )}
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
    </section>
  );
}
