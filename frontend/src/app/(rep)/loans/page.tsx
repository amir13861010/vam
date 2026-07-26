"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Wallet } from "lucide-react";
import api from "@/lib/api";
import { formatAmount, type Loan } from "@/lib/loans";

export default function RepLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ loans: Loan[] }>("/representative/loans")
      .then((r) => setLoans(r.data.loans))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-800">وام‌های موجود</h2>
        <p className="text-sm text-slate-500">طرح‌های وام فعال برای ثبت درخواست</p>
      </div>

      {loading ? (
        <p className="text-slate-500">در حال بارگذاری…</p>
      ) : loans.length === 0 ? (
        <div className="rounded-2xl border border-white/60 bg-white/70 p-10 text-center text-slate-500 backdrop-blur-xl">
          <Wallet className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          در حال حاضر وام فعالی وجود ندارد.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {loans.map((loan) => (
            <div
              key={loan.id}
              className="rounded-2xl border border-white/60 bg-white/70 p-6 shadow-sm backdrop-blur-xl transition hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                    <Wallet className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">{loan.title}</h3>
                    <p className="text-xs text-slate-400">
                      مدت: {loan.repayment_period ?? "—"}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  فعال
                </span>
              </div>

              {loan.description && (
                <p className="mt-3 text-sm text-slate-600 line-clamp-2">{loan.description}</p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs text-slate-400">مبلغ وام</p>
                  <p className="font-bold text-indigo-700" dir="ltr">{formatAmount(loan.amount)} تومان</p>
                </div>
                <Link
                  href={`/loans/${loan.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
                >
                  ثبت درخواست
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
