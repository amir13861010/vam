"use client";

import { useEffect, useState } from "react";
import { Check, Eye, X } from "lucide-react";
import api from "@/lib/api";
import { formatJalaliDate } from "@/lib/date";
import { formatAmount, fieldLabel, isFileField, STATUS_LABELS, STATUS_STYLES, type LoanRequest } from "@/lib/loans";
import FileValue from "@/components/loans/FileValue";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<LoanRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejecting, setRejecting] = useState<LoanRequest | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [viewing, setViewing] = useState<LoanRequest | null>(null);

  function load() {
    setLoading(true);
    api
      .get<{ requests: LoanRequest[] }>("/admin/requests")
      .then((r) => setRequests(r.data.requests))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(req: LoanRequest) {
    if (!confirm("این درخواست تایید شود؟")) return;
    try {
      await api.post(`/admin/requests/${req.id}/approve`);
      setRequests((rs) =>
        rs.map((r) => (r.id === req.id ? { ...r, status: "approved", rejection_reason: null } : r)),
      );
    } catch {
      alert("عملیات ناموفق بود.");
    }
  }

  async function confirmReject() {
    if (!rejecting || !reason.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/admin/requests/${rejecting.id}/reject`, { rejection_reason: reason });
      setRequests((rs) =>
        rs.map((r) =>
          r.id === rejecting.id ? { ...r, status: "rejected", rejection_reason: reason } : r,
        ),
      );
      setRejecting(null);
      setReason("");
    } catch {
      alert("عملیات ناموفق بود.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-800">درخواست‌های وام</h2>
        <p className="text-sm text-slate-500">بررسی و تایید/رد درخواست‌های نمایندگان</p>
      </div>

      <div className="rounded-2xl border border-white/60 bg-white/70 shadow-sm backdrop-blur-xl">
        {loading ? (
          <p className="p-6 text-slate-500">در حال بارگذاری…</p>
        ) : requests.length === 0 ? (
          <p className="p-6 text-center text-slate-500">درخواستی وجود ندارد.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-50/70 text-xs text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">وام</th>
                  <th className="px-6 py-3 font-medium">نماینده</th>
                  <th className="px-6 py-3 font-medium">تاریخ</th>
                  <th className="px-6 py-3 font-medium">وضعیت</th>
                  <th className="px-6 py-3 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req.id} className="transition hover:bg-indigo-50/40">
                    <td className="px-6 py-3.5 font-medium text-slate-800">
                      <div className="flex items-center gap-2">
                        <span>{req.loan?.title ?? `وام #${req.loan_id}`}</span>
                        {req.loan?.deleted_at && (
                          <span className="inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                            وام حذف شده
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {[req.user?.first_name, req.user?.last_name].filter(Boolean).join(" ") || req.user?.email || "—"}
                      <span className="block text-xs text-slate-400" dir="ltr">{req.user?.phone ?? ""}</span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {formatJalaliDate(req.created_at)}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[req.status]}`}>
                        {STATUS_LABELS[req.status]}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewing(req)}
                          className="flex items-center gap-1 rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100"
                        >
                          <Eye className="h-4 w-4" />
                          مشاهده
                        </button>
                        {req.status === "pending" && (
                          <>
                            <button
                              onClick={() => approve(req)}
                              className="flex items-center gap-1 rounded-lg px-2 py-1 text-emerald-600 hover:bg-emerald-50"
                            >
                              <Check className="h-4 w-4" />
                              تایید
                            </button>
                            <button
                              onClick={() => setRejecting(req)}
                              className="flex items-center gap-1 rounded-lg px-2 py-1 text-red-600 hover:bg-red-50"
                            >
                              <X className="h-4 w-4" />
                              رد
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reject reason modal */}
      {rejecting && (
        <Modal onClose={() => { setRejecting(null); setReason(""); }}>
          <h3 className="text-lg font-bold text-slate-900">رد درخواست</h3>
          <p className="mt-1 text-sm text-slate-500">
            دلیل رد درخواست «{rejecting.loan?.title ?? ""}» را وارد کنید. این دلیل برای نماینده قابل مشاهده خواهد بود.
          </p>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            autoFocus
            placeholder="مثلاً: مدارک ناقص است."
            className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
          />
          <div className="mt-5 flex gap-3">
            <button
              onClick={confirmReject}
              disabled={submitting || !reason.trim()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              {submitting ? "..." : "ثبت رد درخواست"}
            </button>
            <button
              onClick={() => { setRejecting(null); setReason(""); }}
              className="rounded-xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-200"
            >
              انصراف
            </button>
          </div>
        </Modal>
      )}

      {/* View request details modal */}
      {viewing && (
        <Modal onClose={() => setViewing(null)}>
          <h3 className="text-lg font-bold text-slate-900">جزئیات درخواست</h3>
          <p className="mt-1 text-sm text-slate-500">
            وام:{" "}
            <span className="font-medium text-slate-700">{viewing.loan?.title ?? "—"}</span>
            {viewing.loan?.deleted_at && (
              <span className="mr-2 inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                وام حذف شده
              </span>
            )}{" "}
            — مبلغ:{" "}
            <span className="font-medium text-slate-700" dir="ltr">{formatAmount(viewing.loan?.amount)}</span>
          </p>

          <div className="mt-4 space-y-2">
            {Object.entries(viewing.form_data ?? {}).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span className="shrink-0 text-slate-500">{fieldLabel(viewing.loan?.form_schema, k)}</span>
                {isFileField(viewing.loan?.form_schema, k) ? (
                  <FileValue url={String(v)} />
                ) : (
                  <span className="font-medium text-slate-800" dir="ltr">{String(v)}</span>
                )}
              </div>
            ))}
            {Object.keys(viewing.form_data ?? {}).length === 0 && (
              <p className="text-sm text-slate-400">داده‌ای ثبت نشده است.</p>
            )}
          </div>

          {viewing.status === "rejected" && viewing.rejection_reason && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-700">
              <p className="font-semibold">دلیل رد:</p>
              <p className="mt-1">{viewing.rejection_reason}</p>
            </div>
          )}

          <button
            onClick={() => setViewing(null)}
            className="mt-5 w-full rounded-xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-200"
          >
            بستن
          </button>
        </Modal>
      )}
    </div>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/60 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
