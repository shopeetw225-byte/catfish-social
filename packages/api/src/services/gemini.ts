/**
 * Gemini API 四格圖生成服務
 *
 * 流程：組裝 prompt → 呼叫 Gemini → 返回 base64 圖片
 * 風格/佈局系統對齊 baoyu-skills (XHS images)
 */

interface GenerateOptions {
  content: string;
  style: string;
  layout: string;
}

export async function generateFourGrid(
  apiKey: string,
  options: GenerateOptions
): Promise<string> {
  const { content, style, layout } = options;

  const prompt = buildFourGridPrompt(content, style, layout);

  // gemini-2.0-flash-preview-image-generation supports native image output
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ["IMAGE"],
        },
      }),
    }
  );

  if (!response.ok) {
    const errBody = await response.text().catch(() => "");
    throw new Error(`Gemini API error: ${response.status} ${errBody.slice(0, 200)}`);
  }

  const data = (await response.json()) as {
    candidates: Array<{
      content: { parts: Array<{ inlineData?: { data: string } }> };
    }>;
  };

  const imagePart = data.candidates?.[0]?.content?.parts?.find(
    (p) => p.inlineData
  );

  if (!imagePart?.inlineData?.data) {
    throw new Error("Gemini did not return an image");
  }

  return imagePart.inlineData.data;
}

/* ── Style Presets (aligned with baoyu-skills/baoyu-xhs-images) ── */

const STYLE_PRESETS: Record<string, string> = {
  cute: `【風格：可愛甜美】
- 色彩：粉紅 #FED7E2、蜜桃 #FEEBC8、薄荷 #C6F6D5、薰衣草 #E9D8FD，背景奶油白或淡粉
- 視覺元素：星芒、愛心、閃光、花朵、圓角柔和形狀
- 圖片效果：柔和剪影、白色/彩色描邊、光暈、奶油膚色濾鏡
- 文字風格：圓潤氣泡手寫字，柔和陰影，配裝飾性粉彩文字
- 整體氛圍：甜美、可愛、少女感`,

  fresh: `【風格：清新自然】
- 色彩：薄荷綠 #9AE6B4、天空藍 #90CDF4、淡黃 #FAF089，背景純白或淡薄荷
- 視覺元素：植物葉片、雲朵、水滴、簡單幾何形狀
- 圖片效果：清新剪影、淡彩描邊、自然光濾鏡
- 文字風格：輕盈乾淨手寫字，充足呼吸空間，清新色彩點綴
- 整體氛圍：透氣、開闊、自然、清爽`,

  warm: `【風格：溫暖舒適】
- 色彩：暖橘 #ED8936、金黃 #F6AD55、陶土 #C05621，背景奶油白 #FFFAF0 或淡蜜桃 #FED7AA
- 視覺元素：陽光光線、咖啡杯、舒適家居物品、溫暖光照效果
- 圖片效果：溫暖色調剪影、柔和描邊、暖光濾鏡
- 文字風格：友善圓潤手寫字，溫暖色彩點綴
- 整體氛圍：溫馨、舒適、親近、療癒`,

  bold: `【風格：大膽醒目】
- 色彩：鮮紅 #E53E3E、亮橘 #DD6B20、明黃 #F6E05E，背景深黑 #000000 或 #1A1A1A
- 視覺元素：驚嘆號、箭頭、星芒、警告圖標
- 圖片效果：銳利剪影、彩色實心或雙層描邊、高飽和度濾鏡
- 文字風格：粗體衝擊力手寫字，強烈陰影，高對比度文字處理
- 整體氛圍：衝擊力強、吸引眼球、緊急感`,

  minimal: `【風格：極簡優雅】
- 色彩：黑 #000000、白 #FFFFFF，背景純白 #FAFAFA，一個內容相關的淡彩色作為點綴
- 視覺元素：單一焦點、細線條、最大化留白
- 圖片效果：乾淨剪影、無描邊、無濾鏡
- 文字風格：簡約手寫字，極少裝飾，只有底線或圈選強調
- 整體氛圍：高級感、克制、知性、專業`,

  retro: `【風格：復古懷舊】
- 色彩：復古橘 #E07A4D、灰粉 #D4A5A5、褪色青 #6B9999，背景老化紙張色，復古金色點綴
- 視覺元素：半色調圓點、復古徽章、膠帶效果、老化紋理覆蓋
- 圖片效果：風格化剪影、虛線或雙層描邊、膠片顆粒或褪色濾鏡
- 文字風格：帶瑕疵的手寫字，老化紋理效果
- 整體氛圍：懷舊、經典、有年代感、潮流復古`,

  pop: `【風格：潮流活力】
- 色彩：亮紅 #F56565、明黃 #ECC94B，搭配霓虹色點綴，淺色背景
- 視覺元素：粗體形狀、對話泡泡、漫畫風效果
- 圖片效果：高飽和度剪影、粗描邊、鮮豔濾鏡
- 文字風格：動感活力手寫字，有輪廓線，氣泡標籤或緞帶裝飾
- 整體氛圍：年輕活力、趣味、漫畫感、吸引互動`,

  notion: `【風格：Notion 筆記風】
- 色彩：黑 #1A1A1A、深灰 #4A4A4A，背景純白，淡粉藍黃作為稀疏點綴
- 視覺元素：簡單線條塗鴉、手繪顫抖效果、幾何形狀、簡筆人物
- 圖片效果：簡約線條風、無濾鏡、單線寬度
- 文字風格：乾淨手繪字體，簡單無襯線標籤，極少文字裝飾
- 整體氛圍：知識分享、數位筆記、極簡手繪、理性`,

  chalkboard: `【風格：黑板教學風】
- 色彩：白色粉筆 #F5F5F5（主文字）、彩色粉筆（黃/粉/藍/綠/橘）作為強調色，背景深色黑板 #1A1A1A 或 #1C2B1C
- 視覺元素：粉筆手繪插圖、線條不完美草圖風、粉筆灰效果
- 圖片效果：粉筆質感線條、無完美幾何形狀、手繪瑕疵感
- 文字風格：粉筆手寫字，帶紋理質感，避免數位感
- 整體氛圍：教室、知識分享、親切教學、手寫黑板`,
};

/* ── Layout Definitions (aligned with baoyu-skills canvas system) ── */

const LAYOUT_PRESETS: Record<string, string> = {
  sparse: `【佈局：稀疏聚焦】
- 信息密度：低（每格 1 個核心焦點）
- 留白比例：60-70%
- 每格只放一個關鍵要點和一個主視覺圖標
- 適合封面、衝擊力語句、金句展示`,

  balanced: `【佈局：均衡標準】
- 信息密度：中（每格 1 個要點 + 補充說明）
- 留白比例：40-50%
- 每格包含標題、短說明文字、圖標
- 適合教學、故事、一般信息分享`,

  dense: `【佈局：密集知識】
- 信息密度：高（每格 2-3 個要點）
- 留白比例：20-30%
- 每格塞入多條信息、列表、數據
- 適合知識卡、速查表、乾貨分享`,

  list: `【佈局：清單列舉】
- 結構：每格為垂直列舉形式
- 帶有序號或符號的條目式排列
- 適合排名、步驟清單、推薦列表
- 每格可容納 2-4 個列表項`,

  comparison: `【佈局：對比展示】
- 結構：四格形成左右或上下對比
- 格 1+3 vs 格 2+4，或格 1+2 vs 格 3+4
- 使用顏色/符號區分正反面或前後差異
- 適合優缺點、前後對比、A vs B`,

  flow: `【佈局：流程步驟】
- 結構：四格之間有連接感和方向性
- 格 1→格 2→格 3→格 4 形成流程
- 使用箭頭或編號引導閱讀順序
- 適合教學步驟、操作指南、時間線`,
};

function buildFourGridPrompt(
  content: string,
  style: string,
  layout: string
): string {
  const styleSection = STYLE_PRESETS[style] || STYLE_PRESETS.balanced;
  const layoutSection = LAYOUT_PRESETS[layout] || LAYOUT_PRESETS.balanced;

  return `你是一位頂尖的社群媒體信息圖設計師，擅長製作手繪風格的四格信息圖。

---

## 圖片規格
- 類型：2×2 四格信息圖（一張完整圖片，內分四格）
- 尺寸：1080×1080 像素（每格 540×540）
- 風格類型：手繪插畫風
- 語言：繁體中文

---

## 核心原則
1. **遵循佈局結構**：嚴格按照佈局定義組織信息架構
2. **手繪質感**：所有元素保持手繪風格，避免機械感
3. **充足留白**：根據佈局密度控制留白，保持視覺清晰
4. **清晰層次**：標題 > 要點 > 說明，視覺層級分明
5. **格線分隔**：四格之間有清晰但柔和的分隔線

---

## 文字要求
- 所有文字必須是手繪風格字體，不要電腦排版感
- 標題醒目突出，要點清晰可讀
- 關鍵概念用視覺強調（底線、圈選、色塊）
- 標籤和說明文字大小適當

---

${styleSection}

---

${layoutSection}

---

## 內容
${content}

---

## 浮水印
右下角小字「貓魚社群助手」，半透明，不影響主視覺`;
}
