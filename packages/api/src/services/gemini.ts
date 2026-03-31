/**
 * Gemini API 四格圖生成服務
 *
 * 流程：組裝 prompt → 呼叫 Gemini → 返回 base64 圖片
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

function buildFourGridPrompt(
  content: string,
  style: string,
  layout: string
): string {
  return `你是一個專業的社群媒體信息圖設計師。

請根據以下內容，生成一張 **2×2 四格信息圖**（一張完整圖片，分成四個等分格子）。

## 內容
${content}

## 要求
- 整張圖片尺寸：1080×1080 像素
- 分成 2×2 四格，每格 540×540
- 每格包含一個要點，配有圖標和簡短文字
- 格子之間有清晰的分隔線
- 風格：${style}
- 佈局：${layout}
- 文字使用繁體中文
- 色彩鮮明、對比度高、適合社群媒體展示
- 底部可加上小小的「貓魚社群助手」浮水印`;
}
