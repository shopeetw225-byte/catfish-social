import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ApiError } from "../lib/api/client";
import { useAuth } from "../auth/AuthProvider";

export function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/generate" replace />;
  }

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
    if (password !== confirmPassword) {
      setError("兩次輸入的密碼不一致");
      return;
    }

    setSubmitting(true);
    try {
      await register(email, password);
      navigate("/generate", { replace: true });
    } catch (submitError) {
      if (submitError instanceof ApiError) {
        setError(submitError.message);
      } else {
        setError("註冊失敗，請稍後再試");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-[10px] border border-warm-200 bg-warm-100 p-6">
      <h2 className="text-xl font-bold text-warm-900">建立帳號</h2>
      <p className="mt-1 text-sm text-warm-600">建立後會直接登入並導向生成頁。</p>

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
            autoComplete="new-password"
            className="w-full rounded-[10px] border border-warm-200 bg-white px-3 py-2 text-sm text-warm-900 outline-none focus:border-coral-500"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-warm-900">確認密碼</span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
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
          {submitting ? "註冊中..." : "建立帳號"}
        </button>
      </form>

      <p className="mt-4 text-sm text-warm-600">
        已有帳號？{" "}
        <Link to="/login" className="font-semibold text-coral-600">
          前往登入
        </Link>
      </p>
    </section>
  );
}
