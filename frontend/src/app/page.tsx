"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import RegisterForm from "@/components/auth/RegisterForm";
import LoginForm from "@/components/auth/LoginForm";

type Mode = "register" | "login";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("register");

  // Redirect logged-in users to their panel.
  useEffect(() => {
    if (loading || !user) return;
    if (user.role === "representative") router.replace("/dashboard");
    else if (user.role === "admin") router.replace("/admin");
  }, [loading, user, router]);

  if (loading) {
    return (
      <main className="auth-bg flex flex-1 items-center justify-center">
        <p className="text-slate-400">در حال بارگذاری…</p>
      </main>
    );
  }

  // If already logged in, show a brief redirecting state.
  if (user) {
    return (
      <main className="auth-bg flex flex-1 items-center justify-center">
        <p className="text-slate-400">در حال انتقال…</p>
      </main>
    );
  }

  // Not logged in: registration form + login link.
  return (
    <main className="auth-bg flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {mode === "register" ? <RegisterForm /> : <LoginForm />}
        <p className="mt-5 text-center text-sm text-slate-500">
          {mode === "register" ? (
            <>
              حساب دارید؟{" "}
              <button onClick={() => setMode("login")} className="font-semibold text-indigo-600 hover:underline">
                ورود به حساب
              </button>
            </>
          ) : (
            <>
              حساب ندارید؟{" "}
              <button onClick={() => setMode("register")} className="font-semibold text-indigo-600 hover:underline">
                ثبت‌نام کنید
              </button>
            </>
          )}
        </p>
      </div>
    </main>
  );
}
