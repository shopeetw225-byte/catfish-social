import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <section className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-r from-magenta-500 via-coral-500 to-amber-500 p-8 text-white shadow-lg">
        <p className="text-xs uppercase tracking-[0.2em] text-white/80">
          Catfish Social
        </p>
        <h2 className="mt-2 text-3xl font-black leading-tight">
          把一段文字，變成可下載的 AI 四格圖
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-white/90">
          支援 9 種風格與 6 種版面。先登入即可進入生成頁，輸入內容後取得完整圖與四張分割子圖。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/generate"
            className="rounded-[10px] bg-white px-4 py-2 text-sm font-semibold text-coral-600 shadow hover:bg-warm-100 transition"
          >
            立即開始生成
          </Link>
          <Link
            to="/register"
            className="rounded-[10px] border border-white/70 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 transition"
          >
            建立帳號
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["AI 生成", "輸入文案即可產生完整四格圖"],
          ["風格選擇", "內建 cute / retro / notion 等 9 種風格"],
          ["版面控制", "sparse 到 flow 共 6 種結構"],
          ["一鍵下載", "完整圖、單張子圖與 ZIP 打包"],
        ].map(([title, desc]) => (
          <article
            key={title}
            className="rounded-[10px] border border-warm-200 bg-warm-100 p-4"
          >
            <h3 className="text-sm font-semibold text-warm-900">{title}</h3>
            <p className="mt-1 text-sm text-warm-600">{desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
