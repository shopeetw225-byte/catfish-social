interface Props {
  result: {
    full: string;
    grids: {
      topLeft: string;
      topRight: string;
      bottomLeft: string;
      bottomRight: string;
    };
  } | null;
  loading: boolean;
}

export function GridPreview({ result, loading }: Props) {
  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-gray-200 min-h-[400px]">
        <div className="text-center space-y-3">
          <div className="animate-spin text-4xl">🐟</div>
          <p className="text-sm text-gray-500">AI 正在生成四格圖...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-gray-200 min-h-[400px]">
        <div className="text-center space-y-2">
          <p className="text-4xl">🐱🐟</p>
          <p className="text-sm text-gray-400">在左邊輸入內容，生成四格圖</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 完整預覽 */}
      <div className="rounded-xl overflow-hidden shadow-lg">
        <img
          src={`data:image/png;base64,${result.full}`}
          alt="四格圖完整預覽"
          className="w-full"
        />
      </div>

      {/* 四格分割預覽 */}
      <div className="grid grid-cols-2 gap-2">
        {(["topLeft", "topRight", "bottomLeft", "bottomRight"] as const).map(
          (pos) => (
            <div key={pos} className="rounded-lg overflow-hidden shadow">
              <img
                src={`data:image/png;base64,${result.grids[pos]}`}
                alt={pos}
                className="w-full"
              />
            </div>
          )
        )}
      </div>

      {/* 下載按鈕 */}
      <div className="flex gap-2">
        <button className="flex-1 rounded-lg bg-green-500 py-2 text-white text-sm font-medium hover:bg-green-600 transition">
          📥 下載完整圖
        </button>
        <button className="flex-1 rounded-lg bg-blue-500 py-2 text-white text-sm font-medium hover:bg-blue-600 transition">
          📥 下載四格分割
        </button>
      </div>
    </div>
  );
}
