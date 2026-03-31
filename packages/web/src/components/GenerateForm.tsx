import { useState } from "react";

const STYLES = [
  { value: "cute", label: "可愛", emoji: "🎀" },
  { value: "fresh", label: "清新", emoji: "🌿" },
  { value: "warm", label: "溫暖", emoji: "☀️" },
  { value: "bold", label: "大膽", emoji: "🔥" },
  { value: "minimal", label: "極簡", emoji: "◻️" },
  { value: "retro", label: "復古", emoji: "📻" },
  { value: "pop", label: "普普", emoji: "🎨" },
  { value: "notion", label: "Notion", emoji: "📝" },
  { value: "chalkboard", label: "黑板", emoji: "🖍️" },
];

const LAYOUTS = [
  { value: "sparse", label: "簡潔", desc: "1-2 個重點" },
  { value: "balanced", label: "均衡", desc: "3-4 個重點" },
  { value: "dense", label: "豐富", desc: "5-8 個重點" },
  { value: "list", label: "清單", desc: "條列式" },
  { value: "comparison", label: "對比", desc: "比較差異" },
  { value: "flow", label: "流程", desc: "步驟導向" },
];

interface Props {
  onGenerate: (content: string, style: string, layout: string) => void;
  loading: boolean;
}

export function GenerateForm({ onGenerate, loading }: Props) {
  const [content, setContent] = useState("");
  const [style, setStyle] = useState("cute");
  const [layout, setLayout] = useState("balanced");

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          輸入內容
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="輸入你想生成四格圖的內容，例如：&#10;&#10;AI 時代必備的四個技能：&#10;1. 提示詞工程&#10;2. 數據分析&#10;3. 自動化思維&#10;4. 持續學習"
          className="w-full h-40 rounded-xl border border-gray-200 p-4 text-sm
                     focus:border-blue-400 focus:ring-2 focus:ring-blue-100
                     resize-none"
        />
      </div>

      {/* Style selector - visual appearance */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          風格
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
          {STYLES.map((s) => (
            <button
              key={s.value}
              onClick={() => setStyle(s.value)}
              className={`rounded-lg px-2 py-1.5 text-xs font-medium transition
                ${
                  style === s.value
                    ? "bg-blue-500 text-white shadow-sm"
                    : "bg-white text-gray-600 border border-gray-200 hover:border-blue-300"
                }`}
            >
              {s.emoji} {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Layout selector - information architecture */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          佈局
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {LAYOUTS.map((l) => (
            <button
              key={l.value}
              onClick={() => setLayout(l.value)}
              className={`rounded-lg px-2 py-2 text-left transition
                ${
                  layout === l.value
                    ? "bg-purple-500 text-white shadow-sm"
                    : "bg-white text-gray-600 border border-gray-200 hover:border-purple-300"
                }`}
            >
              <span className="block text-xs font-medium">{l.label}</span>
              <span
                className={`block text-[10px] ${layout === l.value ? "text-purple-100" : "text-gray-400"}`}
              >
                {l.desc}
              </span>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => onGenerate(content, style, layout)}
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
