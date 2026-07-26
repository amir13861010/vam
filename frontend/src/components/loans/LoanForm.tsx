"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Save, Settings, Wallet } from "lucide-react";
import api from "@/lib/api";
import { Button, Field, Stepper, TextArea } from "@/components/ui";
import FieldBuilder from "@/components/loans/FieldBuilder";
import type { FormField, Loan } from "@/lib/loans";

type Step = 1 | 2;

export default function LoanForm({ loan }: { loan?: Loan }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FormField[]>(loan?.form_schema ?? []);

  const [form, setForm] = useState({
    title: loan?.title ?? "",
    description: loan?.description ?? "",
    amount: loan?.amount != null ? String(loan.amount) : "",
    conditions: loan?.conditions ?? "",
    repayment_period: loan?.repayment_period ?? "",
    status: loan?.status ?? "active",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  // Amount must be a non-negative integer
  const setAmount = (v: string) =>
    setForm((f) => ({ ...f, amount: v.replace(/[^\d]/g, "") }));

  // Validate step 1 before moving on
  function next(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "عنوان وام الزامی است.";
    if (!form.amount.trim()) {
      errs.amount = "مبلغ وام الزامی است.";
    } else if (!/^\d+$/.test(form.amount)) {
      errs.amount = "مبلغ باید فقط عدد باشد.";
    } else if (Number(form.amount) <= 0) {
      errs.amount = "مبلغ باید بزرگ‌تر از صفر باشد.";
    }
    if (!form.repayment_period.trim()) errs.repayment_period = "مدت بازپرداخت الزامی است.";
    if (!form.conditions.trim()) errs.conditions = "شرایط وام الزامی است.";
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});
    setStep(2);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setLoading(true);

    const payload = {
      title: form.title,
      description: form.description || null,
      amount: form.amount ? Number(form.amount) : 0,
      conditions: form.conditions || null,
      repayment_period: form.repayment_period || null,
      status: form.status,
      form_schema: fields.filter((f) => f.label && f.key),
    };

    try {
      if (loan) {
        await api.put(`/admin/loans/${loan.id}`, payload);
      } else {
        await api.post("/admin/loans", payload);
      }
      router.push("/admin/loans");
      router.refresh();
    } catch (err: unknown) {
      const data = (
        err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
      ).response?.data;
      if (data?.errors) {
        const fe: Record<string, string> = {};
        for (const [k, v] of Object.entries(data.errors)) fe[k] = v[0];
        setFieldErrors(fe);
        // Jump back to the step that contains the failing field
        if (fe.title || fe.amount || fe.repayment_period || fe.conditions || fe.status) setStep(1);
      }
      setError(data?.message ?? "خطایی رخ داد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl">
      <Stepper current={step} total={2} />

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-700 backdrop-blur">
          {error}
        </div>
      )}

      {step === 1 ? (
        <>
          {/* Step 1: basic loan info */}
          <div className="rounded-2xl border border-white/60 bg-white/70 p-6 shadow-sm backdrop-blur-xl">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-800">اطلاعات اصلی وام</h2>
                <p className="text-xs text-slate-500">مشخصات طرح وام را وارد کنید</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-3">
                <Field label="عنوان طرح وام" value={form.title} onChange={(e) => set("title", e.target.value)} error={fieldErrors.title} required />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <TextArea
                  label="توضیحات"
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  rows={3}
                  placeholder="توضیحات اختیاری درباره طرح وام"
                />
              </div>
              <Field
                label="مبلغ وام (تومان)"
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={form.amount}
                onChange={(e) => setAmount(e.target.value)}
                error={fieldErrors.amount}
                required
                placeholder="100000000"
              />
              <Field label="مدت بازپرداخت" value={form.repayment_period} onChange={(e) => set("repayment_period", e.target.value)} error={fieldErrors.repayment_period} required placeholder="۳۶ ماه" />
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">وضعیت</span>
                <select
                  value={form.status}
                  onChange={(e) => set("status", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/80 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                >
                  <option value="active">فعال</option>
                  <option value="inactive">غیرفعال</option>
                </select>
              </label>
              <div className="sm:col-span-2 lg:col-span-3">
                <TextArea
                  label="شرایط"
                  value={form.conditions}
                  onChange={(e) => set("conditions", e.target.value)}
                  error={fieldErrors.conditions}
                  rows={2}
                  required
                  placeholder="شرایط لازم برای دریافت این وام"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push("/admin/loans")}
              className="w-full sm:w-auto"
            >
              انصراف
            </Button>
            <Button type="button" onClick={next} icon={ArrowLeft} className="w-full sm:w-auto">
              مرحله بعد — فرم درخواست
            </Button>
          </div>
        </>
      ) : (
        <>
          {/* Step 2: dynamic request form builder */}
          <div className="rounded-2xl border border-white/60 bg-white/70 p-6 shadow-sm backdrop-blur-xl">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-800">فرم درخواست نماینده</h2>
                <p className="text-xs text-slate-500">
                  فیلدهایی که نماینده هنگام درخواست این وام باید پر کند را تعریف کنید
                </p>
              </div>
            </div>
            <FieldBuilder fields={fields} onChange={setFields} />
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              icon={ArrowRight}
              onClick={() => setStep(1)}
              className="w-full sm:w-auto"
            >
              بازگشت به اطلاعات وام
            </Button>
            <Button type="submit" loading={loading} icon={Save} className="w-full sm:w-auto">
              {loan ? "ذخیره تغییرات" : "ایجاد وام"}
            </Button>
          </div>
        </>
      )}
    </form>
  );
}
