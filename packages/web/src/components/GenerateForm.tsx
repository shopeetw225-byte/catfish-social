import { useState } from "react";

const STYLES = [
  { value: "cute", label: "可愛" },
  { value: "fresh", label: "清新" },
  { value: "warm", label: "溫暖" },
  { value: "bold", label: "大膽" },
  { value: "minimal", label: "極簡" },
  { value: "retro", label: "復古" },
  { value: "pop", label: "普普" },
  { value: "notion", label: "Notion" },
];

interface Props {
  onGenerate: (content: string, style: string) => void;
  loading: boolean;
}

export function GenerateForm({ onGenerate, loading }: Props) {
  const [content, setContent] = useState("");
  const [style, setStyle] = useState("cute");

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          輸入內容
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="輸入你想生成四格圖的內容，例如：&#10;&#10;AI 時代必備的四個技能：&#10;1. 提示詞工程&#10;2. 數據分析&#10;3. 自動化思維&#10;4. 持續學習"
          className="w-full h-48 rounded-xl border border-gray-200 p-4 text-sm
                     focus:border-blue-400 focus:ring-2 focus:ring-blue-100
                     resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          風格
        </label>
        <div className="grid grid-cols-4 gap-2">
          {STYLES.map((s) => (
            <button
              key={s.value}
              onClick={() => setStyle(s.value)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition
                ${
                  style === s.value
                    ? "bg-blue-500 text-white shadow-sm"
                    : "bg-white text-gray-600 border border-gray-200 hover:border-blue-300"
                }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => onGenerate(content, style)}
        disabled={loading || !content.trim()}
        className="w-full rounded-xl bg-gradient-to-r from-blue-500 to-purple-500
                   py-3 text-white font-medium shadow-lg
                   hover:from-blue-600 hover:to-purple-600
                   disabled:opacity-50 disabled:cursor-not-allowed
                   transition"
      >
        {loading ? "生成中..." : "🎨 生成四格圖"}
      </button>
    </div>
  );
}
