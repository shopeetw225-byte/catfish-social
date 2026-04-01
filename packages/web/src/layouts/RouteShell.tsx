import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

function navClassName({ isActive }: { isActive: boolean }) {
  return [
    "rounded-md px-3 py-1.5 text-sm font-medium transition",
    isActive
      ? "bg-coral-100 text-coral-600"
      : "text-warm-600 hover:bg-warm-100 hover:text-warm-900",
  ].join(" ");
}

export function RouteShell() {
  const { user, isInitializing, isAuthenticated, logout, authError } = useAuth();

  return (
    <div className="min-h-screen bg-warm-50 font-sans flex flex-col">
      <header className="bg-transparent backdrop-blur-sm border-b border-warm-200/60">
        <div className="mx-auto max-w-5xl px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🐱🐟</span>
            <div>
              <h1 className="text-base font-extrabold text-warm-900 leading-tight">
                貓魚社群助手
              </h1>
              <p className="text-xs text-warm-600 leading-tight">
                AI 四格圖生成器
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={navClassName}>
              首頁
            </NavLink>
            <NavLink to="/generate" className={navClassName}>
              生成頁
            </NavLink>
            {isAuthenticated ? null : (
              <>
                <NavLink to="/login" className={navClassName}>
                  登入
                </NavLink>
                <NavLink to="/register" className={navClassName}>
                  註冊
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-8 flex-1">
        {!isInitializing && authError && (
          <div className="mb-4 rounded-[10px] border border-warm-200 bg-warm-100 p-3 text-sm text-warm-600">
            {authError}
          </div>
        )}

        {!isInitializing && isAuthenticated && user && (
          <div className="mb-4 flex items-center justify-between rounded-[10px] border border-warm-200 bg-warm-100 px-4 py-2">
            <p className="text-sm text-warm-600">
              已登入：<span className="font-medium text-warm-900">{user.email}</span>
            </p>
            <button
              type="button"
              onClick={() => {
                void logout();
              }}
              className="rounded-md border border-warm-200 px-3 py-1.5 text-sm text-warm-600 hover:border-coral-500 hover:text-coral-600 transition"
            >
              登出
            </button>
          </div>
        )}

        <Outlet />
      </main>

      <footer className="mt-auto border-t border-warm-200/60">
        <div className="mx-auto max-w-5xl px-4 py-4 text-center text-sm text-warm-600">
          貓魚社群助手 &copy; 2026
        </div>
      </footer>
    </div>
  );
}
