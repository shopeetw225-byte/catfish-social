import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../lib/api/client";
import { useAuth } from "../auth/AuthProvider";

interface LocationState {
  from?: string;
}

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/generate" replace />;
  }

  const targetPath =
    (location.state as LocationState | null)?.from ?? "/generate";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!email.includes("@")) {
      setError("請輸入有效的 Email");
      return;
    }
    if (password.length < 8) {
      setError("密碼至少需要 8 個字元");
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      navigate(targetPath, { replace: true });
    } catch (submitError) {
      if (submitError instanceof ApiError) {
        setError(submitError.message);
      } else {
        setError("登入失敗，請稍後再試");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-[10px] border border-warm-200 bg-warm-100 p-6">
      <h2 className="text-xl font-bold text-warm-900">登入帳號</h2>
      <p className="mt-1 text-sm text-warm-600">登入後可使用受保護的生成頁。</p>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1">
          <span className="text-sm font-medium text-warm-900">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            autoComplete="email"
            className="w-full rounded-[10px] border border-warm-200 bg-white px-3 py-2 text-sm text-warm-900 outline-none focus:border-coral-500"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-warm-900">密碼</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            className="w-full rounded-[10px] border border-warm-200 bg-white px-3 py-2 text-sm text-warm-900 outline-none focus:border-coral-500"
          />
        </label>

        {error && (
          <p className="rounded-md border border-coral-500/30 bg-coral-100 px-3 py-2 text-sm text-coral-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-[10px] bg-gradient-to-r from-magenta-500 via-coral-500 to-amber-500 py-2.5 text-sm font-semibold text-white shadow hover:from-magenta-600 hover:via-coral-600 hover:to-amber-500 disabled:cursor-not-allowed disabled:opacity-60 transition"
        >
          {submitting ? "登入中..." : "登入"}
        </button>
      </form>

      <p className="mt-4 text-sm text-warm-600">
        還沒有帳號？{" "}
        <Link to="/register" className="font-semibold text-coral-600">
          前往註冊
        </Link>
      </p>
    </section>
  );
}
