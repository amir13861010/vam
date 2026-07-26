"use client";

import { useState } from "react";
import { KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Button, Field, GlassCard } from "@/components/ui";

export default function AdminLogin() {
  const { setSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await api.post<{ user: AuthUser; token: string }>(
        "/admin/auth/login",
        { email, password },
      );
      setSession(res.data.token, res.data.user);
    } catch (err: unknown) {
      const data = (
        err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
      ).response?.data;
      if (data?.errors) {
        const fe: Record<string, string> = {};
        for (const [k, v] of Object.entries(data.errors)) fe[k] = v[0];
        setFieldErrors(fe);
      }
      setError(data?.message ?? "خطایی رخ داد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassCard>
      <div className="mb-6 flex flex-col items-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-300">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">ورود مدیر</h2>
        <p className="mt-1 text-sm text-slate-500">پنل مدیریت سامانه</p>
      </div>

      {error && (
        <div className="mb-4">
          <Alert kind="error">{error}</Alert>
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        <Field label="ایمیل" type="email" dir="ltr" icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} error={fieldErrors.email} required placeholder="admin@vam.test" />
        <Field label="رمز عبور" type="password" dir="ltr" icon={Lock} value={password} onChange={(e) => setPassword(e.target.value)} error={fieldErrors.password} required />
        <Button type="submit" loading={loading} icon={KeyRound} className="w-full">
          ورود به پنل مدیریت
        </Button>
      </form>
    </GlassCard>
  );
}

type AuthUser = {
  id: number;
  role: "admin" | "representative";
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
};
