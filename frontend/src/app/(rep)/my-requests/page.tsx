"use client";

import { useEffect, useState } from "react";
import { Inbox } from "lucide-react";
import api from "@/lib/api";
import { formatJalaliDate } from "@/lib/date";
import { formatAmount, fieldLabel, isFileField, STATUS_LABELS, STATUS_STYLES, type LoanRequest } from "@/lib/loans";
import FileValue from "@/components/loans/FileValue";

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<LoanRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ requests: LoanRequest[] }>("/representative/my-requests")
      .then((r) => setRequests(r.data.requests))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-800">درخواست‌های من</h2>
        <p className="text-sm text-slate-500">وضعیت درخواست‌های وام شما</p>
      </div>

      {loading ? (
        <p className="text-slate-500">در حال بارگذاری…</p>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-white/60 bg-white/70 p-10 text-center text-slate-500 backdrop-blur-xl">
          <Inbox className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          هنوز درخواستی ثبت نکرده‌اید.
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div
              key={req.id}
              className="rounded-2xl border border-white/60 bg-white/70 p-5 shadow-sm backdrop-blur-xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-800">{req.loan?.title ?? `وام #${req.loan_id}`}</h3>
                    {req.loan?.deleted_at && (
                      <span className="inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                        وام حذف شده
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    مبلغ: <span dir="ltr">{formatAmount(req.loan?.amount)}</span> تومان —{" "}
                    {formatJalaliDate(req.created_at)}
                  </p>
                </div>
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[req.status]}`}>
                  {STATUS_LABELS[req.status]}
                </span>
              </div>

              {req.status === "rejected" && req.rejection_reason && (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-700">
                  <p className="font-semibold">دلیل رد درخواست:</p>
                  <p className="mt-1">{req.rejection_reason}</p>
                </div>
              )}

              {req.form_data && Object.keys(req.form_data).length > 0 && (
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm text-indigo-600 hover:underline">
                    مشاهده اطلاعات ثبت‌شده
                  </summary>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {Object.entries(req.form_data).map(([k, v]) => (
                      <div key={k} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
                        <span className="text-slate-500">{fieldLabel(req.loan?.form_schema, k)}: </span>
                        {isFileField(req.loan?.form_schema, k) ? (
                          <span className="mt-1 block">
                            <FileValue url={String(v)} />
                          </span>
                        ) : (
                          <span className="font-medium text-slate-800" dir="ltr">{String(v)}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
