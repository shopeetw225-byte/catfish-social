import { useState } from "react";

const SHOWCASE_STYLES = [
  {
    value: "cute",
    label: "可愛甜美",
    emoji: "🎀",
    desc: "粉嫩色調、圓潤元素、少女感設計",
    bg: "linear-gradient(135deg, #FED7E2, #FEEBC8)",
    accent: "#e8637a",
    icons: ["💕", "✨", "🌸", "⭐"],
  },
  {
    value: "fresh",
    label: "清新自然",
    emoji: "🌿",
    desc: "薄荷綠調、自然元素、輕盈呼吸感",
    bg: "linear-gradient(135deg, #C6F6D5, #90CDF4)",
    accent: "#38a169",
    icons: ["🍃", "💧", "☁️", "🌱"],
  },
  {
    value: "warm",
    label: "溫暖舒適",
    emoji: "☀️",
    desc: "暖橘色系、療癒風格、溫馨質感",
    bg: "linear-gradient(135deg, #FEEBC8, #FED7AA)",
    accent: "#dd6b20",
    icons: ["☕", "🌅", "🧣", "🕯️"],
  },
  {
    value: "bold",
    label: "大膽醒目",
    emoji: "🔥",
    desc: "高對比度、衝擊力強、吸引眼球",
    bg: "linear-gradient(135deg, #1A1A1A, #2D2D2D)",
    accent: "#E53E3E",
    icons: ["⚡", "🎯", "❗", "💥"],
    dark: true,
  },
  {
    value: "minimal",
    label: "極簡優雅",
    emoji: "◻️",
    desc: "黑白留白、單一焦點、高級質感",
    bg: "linear-gradient(135deg, #FAFAFA, #F0F0F0)",
    accent: "#1A1A1A",
    icons: ["▪️", "─", "○", "·"],
  },
  {
    value: "retro",
    label: "復古懷舊",
    emoji: "📻",
    desc: "褪色色調、膠片顆粒、年代感美學",
    bg: "linear-gradient(135deg, #D4A5A5, #6B9999)",
    accent: "#E07A4D",
    icons: ["📼", "🎞️", "🏷️", "📜"],
  },
  {
    value: "pop",
    label: "潮流活力",
    emoji: "🎨",
    desc: "漫畫風格、對話泡泡、年輕活力",
    bg: "linear-gradient(135deg, #F56565, #ECC94B)",
    accent: "#F56565",
    icons: ["💬", "💫", "🎉", "🎪"],
  },
  {
    value: "notion",
    label: "Notion 筆記",
    emoji: "📝",
    desc: "線條塗鴉、手繪風格、知識分享",
    bg: "linear-gradient(135deg, #FFFFFF, #F5F5F5)",
    accent: "#4A4A4A",
    icons: ["✏️", "📎", "🔲", "💡"],
  },
  {
    value: "chalkboard",
    label: "黑板教學",
    emoji: "🖍️",
    desc: "粉筆質感、教室風格、知識感滿滿",
    bg: "linear-gradient(135deg, #1A1A1A, #1C2B1C)",
    accent: "#F6E05E",
    icons: ["📐", "✅", "📊", "🔤"],
    dark: true,
  },
];

export function StyleShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = SHOWCASE_STYLES[activeIndex];

  return (
    <section className="mb-10">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-extrabold text-warm-900 mb-2">
          九種風格，無限可能
        </h2>
        <p className="text-sm text-warm-600">
          選擇最適合你內容的視覺風格，AI 自動生成精美四格圖
        </p>
      </div>

      {/* Featured style preview */}
      <div
        className="rounded-2xl p-6 mb-4 transition-all duration-500 shadow-lg"
        style={{ background: active.bg }}
      >
        <div className="grid grid-cols-2 gap-3">
          {active.icons.map((icon, i) => (
            <div
              key={i}
              className={`rounded-xl p-4 text-center backdrop-blur-sm ${
                active.dark
                  ? "bg-white/10 text-white"
                  : "bg-white/60 text-warm-900"
              }`}
            >
              <div className="text-3xl mb-1">{icon}</div>
              <div
                className={`text-xs font-medium ${active.dark ? "text-white/70" : "text-warm-600"}`}
              >
                要點 {i + 1}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center">
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
              active.dark
                ? "bg-white/20 text-white"
                : "bg-white/80 text-warm-900"
            }`}
          >
            {active.emoji} {active.label}
          </span>
        </div>
      </div>

      {/* Style selector pills */}
      <div className="flex flex-wrap justify-center gap-1.5">
        {SHOWCASE_STYLES.map((s, i) => (
          <button
            key={s.value}
            onClick={() => setActiveIndex(i)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              activeIndex === i
                ? "bg-coral-600 text-white shadow-sm"
                : "bg-warm-100 text-warm-600 border border-warm-200 hover:border-coral-500"
            }`}
          >
            {s.emoji} {s.label}
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-warm-300 mt-3">{active.desc}</p>
    </section>
  );
}
