"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, KeyRound, LogIn, Phone, ShieldCheck } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Button, Field, GlassCard, Stepper } from "@/components/ui";
import OtpInput from "@/components/OtpInput";

type Step = 1 | 2;

export default function LoginForm() {
  const { setSession } = useAuth();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debugCode, setDebugCode] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const submittedRef = useRef<string>("");

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await api.post<{ debug_code: string }>("/auth/login/send-code", { phone });
      setDebugCode(res.data.debug_code);
      setStep(2);
    } catch (err: unknown) {
      handleErr(err);
    } finally {
      setLoading(false);
    }
  }

  async function verify(e?: React.FormEvent) {
    e?.preventDefault();
    if (code.length !== 4) return;
    setError(null);
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await api.post<{ user: AuthUser; token: string }>(
        "/auth/login/verify",
        { phone, code },
      );
      setSession(res.data.token, res.data.user);
    } catch (err: unknown) {
      handleErr(err);
    } finally {
      setLoading(false);
    }
  }

  // Auto-verify when 4 digits entered
  useEffect(() => {
    if (step !== 2) return;
    if (code.length === 4 && code !== submittedRef.current && !loading) {
      submittedRef.current = code;
      void verify();
    }
  }, [code, step, loading]);

  function handleErr(err: unknown) {
    const data = (
      err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
    ).response?.data;
    if (data?.errors) {
      const fe: Record<string, string> = {};
      for (const [k, v] of Object.entries(data.errors)) fe[k] = v[0];
      setFieldErrors(fe);
    }
    setError(data?.message ?? "خطایی رخ داد. دوباره تلاش کنید.");
  }

  return (
    <GlassCard>
      <div className="mb-6 flex flex-col items-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-300">
          <LogIn className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">ورود به حساب</h2>
        <p className="mt-1 text-sm text-slate-500">
          {step === 1 ? "شماره تلفن خود را وارد کنید" : "کد تایید را وارد کنید"}
        </p>
      </div>

      <Stepper current={step} total={2} />

      {error && (
        <div className="mb-4">
          <Alert kind="error">{error}</Alert>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={sendCode} className="space-y-4">
          <Field label="شماره تلفن" dir="ltr" icon={Phone} value={phone} onChange={(e) => setPhone(e.target.value)} error={fieldErrors.phone} required placeholder="0912XXXXXXX" />
          <Button type="submit" loading={loading} icon={ArrowLeft} className="w-full">
            دریافت کد تایید
          </Button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-4">
          {debugCode && (
            <Alert>
              حالت تستی — کد تایید شما:{" "}
              <span className="font-bold tracking-widest" dir="ltr">
                {debugCode}
              </span>
            </Alert>
          )}
          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">کد تایید ۴ رقمی</span>
            <OtpInput value={code} onChange={setCode} icon={KeyRound} />
            {fieldErrors.code && (
              <p className="mt-1 text-center text-xs text-red-600">{fieldErrors.code}</p>
            )}
          </div>
          <Button type="submit" loading={loading} icon={ShieldCheck} className="w-full">
            ورود
          </Button>
          <button
            type="button"
            onClick={() => {
              setStep(1);
              setDebugCode(null);
              submittedRef.current = "";
            }}
            className="flex w-full items-center justify-center gap-1 text-sm text-slate-500 hover:text-slate-700"
          >
            <ArrowRight className="h-4 w-4" />
            بازگشت
          </button>
        </form>
      )}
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
