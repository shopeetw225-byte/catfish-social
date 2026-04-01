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
        <label className="block text-sm font-semibold text-warm-900 mb-2">
          輸入內容
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="輸入你想生成四格圖的內容，例如：&#10;&#10;AI 時代必備的四個技能：&#10;1. 提示詞工程&#10;2. 數據分析&#10;3. 自動化思維&#10;4. 持續學習"
          className="w-full h-40 rounded-[10px] border border-warm-200 bg-warm-100 p-4 text-sm text-warm-900 placeholder:text-warm-300
                     focus:border-coral-500 focus:ring-2 focus:ring-coral-100
                     resize-none transition"
        />
      </div>

      {/* Style selector - visual appearance */}
      <div>
        <label className="block text-sm font-semibold text-warm-900 mb-2">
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
                    ? "bg-coral-600 text-white shadow-sm"
                    : "bg-warm-100 text-warm-600 border border-warm-200 hover:border-coral-600"
                }`}
            >
              {s.emoji} {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Layout selector - information architecture */}
      <div>
        <label className="block text-sm font-semibold text-warm-900 mb-2">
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
                    ? "bg-magenta-500 text-white shadow-sm"
                    : "bg-warm-100 text-warm-600 border border-warm-200 hover:border-magenta-500"
                }`}
            >
              <span className="block text-xs font-medium">{l.label}</span>
              <span
                className={`block text-[10px] ${layout === l.value ? "text-white/70" : "text-warm-600"}`}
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
        className="w-full rounded-[10px] bg-gradient-to-r from-magenta-500 via-coral-500 to-amber-500
                   py-4 text-white font-semibold text-lg shadow-lg
                   hover:from-magenta-600 hover:via-coral-600 hover:to-amber-500
                   disabled:opacity-50 disabled:cursor-not-allowed
                   transition"
      >
        {loading ? "生成中..." : "生成四格圖"}
      </button>
    </div>
  );
}
