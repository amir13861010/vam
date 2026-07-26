"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Wallet } from "lucide-react";
import api from "@/lib/api";
import { formatAmount, type Loan } from "@/lib/loans";
import DynamicRequestForm from "@/components/loans/DynamicRequestForm";

export default function RepLoanDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [loan, setLoan] = useState<Loan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api
      .get<{ loan: Loan }>(`/representative/loans/${params.id}`)
      .then((r) => setLoan(r.data.loan))
      .catch(() => setError("وام یافت نشد یا غیرفعال است."))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <p className="text-slate-500">در حال بارگذاری…</p>;
  if (error || !loan) return <p className="text-red-600">{error ?? "خطا."}</p>;

  if (done) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-white/60 bg-white/70 p-8 text-center shadow-sm backdrop-blur-xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">درخواست شما ثبت شد</h2>
        <p className="mt-1 text-sm text-slate-500">درخواست شما در انتظار تایید مدیر است.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => router.push("/loans")}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            بازگشت به وام‌ها
          </button>
          <button
            onClick={() => router.push("/my-requests")}
            className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-200"
          >
            مشاهده درخواست‌های من
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-white/60 bg-white/70 p-6 shadow-sm backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <Wallet className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-slate-800">{loan.title}</h2>
            <p className="text-sm text-slate-500">
              مبلغ: <span className="font-semibold text-indigo-700" dir="ltr">{formatAmount(loan.amount)}</span> تومان
              {loan.repayment_period ? ` — مدت: ${loan.repayment_period}` : ""}
            </p>
          </div>
        </div>
        {loan.description && (
          <p className="mt-3 text-sm text-slate-600">{loan.description}</p>
        )}
        {loan.conditions && (
          <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <span className="font-semibold text-slate-700">شرایط: </span>
            {loan.conditions}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-white/60 bg-white/70 p-6 shadow-sm backdrop-blur-xl">
        <h3 className="mb-4 text-center font-semibold text-slate-800">فرم درخواست</h3>
        <DynamicRequestForm loan={loan} onDone={() => setDone(true)} />
      </div>
    </div>
  );
}
