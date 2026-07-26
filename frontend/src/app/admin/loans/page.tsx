"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Pencil, PlusCircle, Trash2, Users, Wallet } from "lucide-react";
import api from "@/lib/api";
import {
  formatAmount,
  STATUS_LABELS,
  STATUS_STYLES,
  type Loan,
  type LoanRequest,
} from "@/lib/loans";

export default function AdminLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [requests, setRequests] = useState<LoanRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [selected, setSelected] = useState<Loan | null>(null);

  function load() {
    setLoading(true);
    Promise.all([
      api.get<{ loans: Loan[] }>("/admin/loans"),
      api.get<{ requests: LoanRequest[] }>("/admin/requests"),
    ])
      .then(([l, r]) => {
        setLoans(l.data.loans);
        setRequests(r.data.requests);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id: number) {
    if (!confirm("آیا از حذف این وام مطمئن هستید؟")) return;
    setDeleting(id);
    try {
      await api.delete(`/admin/loans/${id}`);
      setLoans((l) => l.filter((x) => x.id !== id));
    } catch {
      alert("حذف ناموفق بود.");
    } finally {
      setDeleting(null);
    }
  }

  // Count requests per loan + pending count
  const reqCount = useMemo(() => {
    const map: Record<number, { total: number; pending: number }> = {};
    for (const r of requests) {
      if (!map[r.loan_id]) map[r.loan_id] = { total: 0, pending: 0 };
      map[r.loan_id].total++;
      if (r.status === "pending") map[r.loan_id].pending++;
    }
    return map;
  }, [requests]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800">لیست وام‌ها</h2>
          <p className="text-sm text-slate-500">مدیریت طرح‌های وام سامانه</p>
        </div>
        <Link
          href="/admin/loans/new"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <PlusCircle className="h-5 w-5" />
          افزودن وام
        </Link>
      </div>

      {loading ? (
        <p className="text-slate-500">در حال بارگذاری…</p>
      ) : loans.length === 0 ? (
        <div className="rounded-2xl border border-white/60 bg-white/70 p-10 text-center text-slate-500 backdrop-blur-xl">
          <Wallet className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          هنوز وامی ثبت نشده است.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {loans.map((loan) => {
            const c = reqCount[loan.id] ?? { total: 0, pending: 0 };
            return (
              <div
                key={loan.id}
                className="group flex flex-col rounded-2xl border border-white/60 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                      <Wallet className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{loan.title}</h3>
                      <p className="text-xs text-slate-400">مدت: {loan.repayment_period ?? "—"}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                      loan.status === "active"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {loan.status === "active" ? "فعال" : "غیرفعال"}
                  </span>
                </div>

                {loan.description && (
                  <p className="mt-3 line-clamp-2 text-sm text-slate-600">{loan.description}</p>
                )}

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-400">مبلغ</p>
                    <p className="font-bold text-indigo-700" dir="ltr">{formatAmount(loan.amount)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">فیلدهای فرم</p>
                    <p className="font-medium text-slate-700">{(loan.form_schema ?? []).length} فیلد</p>
                  </div>
                  <div className="col-span-2 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                    <Users className="h-4 w-4 text-slate-500" />
                    <span className="text-xs text-slate-600">
                      {c.total} درخواست
                      {c.pending > 0 && (
                        <span className="mr-1 font-semibold text-amber-600">({c.pending} در انتظار)</span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => setSelected(loan)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-100"
                  >
                    <Eye className="h-4 w-4" />
                    مشاهده
                  </button>
                  <Link
                    href={`/admin/loans/${loan.id}/edit`}
                    className="flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-slate-600 transition hover:bg-slate-100"
                    title="ویرایش"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => remove(loan.id)}
                    disabled={deleting === loan.id}
                    className="flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    title="حذف"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <LoanDetailModal
          loan={selected}
          requests={requests.filter((r) => r.loan_id === selected.id)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function LoanDetailModal({
  loan,
  requests,
  onClose,
}: {
  loan: Loan;
  requests: LoanRequest[];
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/60 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <Wallet className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">{loan.title}</h3>
              <span
                className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  loan.status === "active"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {loan.status === "active" ? "فعال" : "غیرفعال"}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {/* Loan info grid */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Info label="مبلغ وام" value={`${formatAmount(loan.amount)} تومان`} ltr />
          <Info label="مدت بازپرداخت" value={loan.repayment_period ?? "—"} />
          {loan.description && (
            <div className="sm:col-span-2">
              <Info label="توضیحات" value={loan.description} />
            </div>
          )}
          {loan.conditions && (
            <div className="sm:col-span-2">
              <Info label="شرایط" value={loan.conditions} />
            </div>
          )}
        </div>

        {/* Form fields */}
        {(loan.form_schema ?? []).length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-slate-700">فیلدهای فرم درخواست:</p>
            <div className="flex flex-wrap gap-2">
              {(loan.form_schema ?? []).map((f) => (
                <span
                  key={f.key}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs text-indigo-700"
                >
                  {f.label}
                  {f.required && <span className="text-red-500">*</span>}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Requesting users */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-5 w-5 text-slate-500" />
            <h4 className="font-semibold text-slate-800">
              کاربران ثبت‌نام‌کننده ({requests.length})
            </h4>
          </div>
          {requests.length === 0 ? (
            <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
              هنوز برای این وام درخواستی ثبت نشده است.
            </p>
          ) : (
            <div className="space-y-2">
              {requests.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                      {(r.user?.first_name ?? "؟").charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {[r.user?.first_name, r.user?.last_name].filter(Boolean).join(" ") || r.user?.email || "—"}
                      </p>
                      <p className="text-xs text-slate-400" dir="ltr">{r.user?.phone ?? ""}</p>
                    </div>
                  </div>
                  <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[r.status]}`}>
                    {STATUS_LABELS[r.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-200"
        >
          بستن
        </button>
      </div>
    </div>
  );
}

function Info({ label, value, ltr }: { label: string; value: string; ltr?: boolean }) {
  return (
    <div className="rounded-xl bg-slate-50 px-4 py-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-800" dir={ltr ? "ltr" : "rtl"}>
        {value}
      </p>
    </div>
  );
}
