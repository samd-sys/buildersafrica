
"use client";

import { useState } from "react";
import Link from "next/link";
import { Turnstile } from "@marsidev/react-turnstile";
import { supabase } from "@/lib/supabase";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [widgetKey, setWidgetKey] = useState(0);

  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess(false);

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!captchaToken) {
      setError("Please complete the CAPTCHA verification.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        normalizedEmail,
        {
          redirectTo: `${window.location.origin}/reset-password`,
          captchaToken,
        }
      );

      if (error) {
        setError(error.message);
        setCaptchaToken(null);
        setWidgetKey((prev) => prev + 1);
        return;
      }

      setSuccess(true);
    } catch {
      setError("Something went wrong. Please try again.");
      setCaptchaToken(null);
      setWidgetKey((prev) => prev + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl sm:p-8">

        <div className="mb-7 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00AFEF]/10">
            <svg
              className="h-7 w-7 text-[#00AFEF]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M3 8l9 6 9-6M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z"
              />
            </svg>
          </div>

          <h1 className="text-3xl font-bold">
            Forgot password?
          </h1>

          <p className="mt-3 text-sm text-muted">
            No worries. Enter your registered email address and
            we'll send you instructions to reset your password.
          </p>
        </div>

        {success ? (
          <div className="space-y-5 text-center">
            <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4">
              <p className="font-semibold text-green-400">
                Recovery email requested!
              </p>

              <p className="mt-2 break-all text-sm text-muted">
                If an account exists for {email}, you'll receive
                a password recovery email shortly.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSuccess(false);
                setCaptchaToken(null);
                setWidgetKey((prev) => prev + 1);
              }}
              className="w-full rounded-lg border border-border py-3 text-sm font-medium transition hover:bg-surface-secondary"
            >
              Try another email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-muted"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                disabled={loading}
                className="w-full rounded-lg border border-border bg-surface-secondary px-4 py-3 text-sm outline-none transition focus:border-[#00AFEF] focus:ring-2 focus:ring-[#00AFEF]/20"
              />
            </div>

            {/* CLOUDFLARE TURNSTILE */}
            <div className="flex w-full justify-center overflow-x-auto">
              {turnstileSiteKey ? (
                <Turnstile
                  key={widgetKey}
                  siteKey={turnstileSiteKey}
                  onSuccess={(token) => {
                    setCaptchaToken(token);
                    setError("");
                  }}
                  onExpire={() => {
                    setCaptchaToken(null);
                  }}
                  onError={() => {
                    setCaptchaToken(null);
                    setError(
                      "CAPTCHA verification failed. Please try again."
                    );
                  }}
                />
              ) : (
                <p className="text-xs text-red-400">
                  CAPTCHA configuration is missing.
                </p>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !captchaToken || !turnstileSiteKey}
              className="w-full rounded-lg bg-[#00AFEF] px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Sending recovery email..."
                : "Send recovery email"}
            </button>

          </form>
        )}

        <div className="mt-7 text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-[#00AFEF] hover:underline"
          >
            ← Back to login
          </Link>
        </div>

      </div>
    </main>
  );
}
