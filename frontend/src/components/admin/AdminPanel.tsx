"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Users } from "lucide-react";
import api from "@/lib/api";
import { formatJalaliDate } from "@/lib/date";

type Rep = {
  id: number;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  created_at?: string;
};

type Dashboard = {
  user: { id: number; first_name: string | null; last_name: string | null; email: string | null };
  stats: { total_representatives: number; total_admins: number };
  representatives: { data: Rep[]; current_page: number; last_page: number };
};

export default function AdminDashboard() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<Dashboard>("/admin/dashboard")
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="تعداد نمایندگان" value={data?.stats.total_representatives ?? "—"} icon={Users} />
        <StatCard label="تعداد مدیران" value={data?.stats.total_admins ?? "—"} icon={ShieldCheck} />
      </div>

      <div className="rounded-2xl border border-white/60 bg-white/70 shadow-sm backdrop-blur-xl">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="font-semibold text-slate-800">فهرست نمایندگان</h2>
        </div>
        {loading ? (
          <p className="p-6 text-slate-500">در حال بارگذاری…</p>
        ) : data && data.representatives.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-50/70 text-xs text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">نام و نام خانوادگی</th>
                  <th className="px-6 py-3 font-medium">ایمیل</th>
                  <th className="px-6 py-3 font-medium">شماره تماس</th>
                  <th className="px-6 py-3 font-medium">تاریخ عضویت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.representatives.data.map((r) => (
                  <tr key={r.id} className="transition hover:bg-indigo-50/40">
                    <td className="px-6 py-3.5 font-medium text-slate-800">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                          {(r.first_name ?? "؟").charAt(0)}
                        </span>
                        {r.first_name} {r.last_name}
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600" dir="ltr">{r.email ?? "—"}</td>
                    <td className="px-6 py-3.5 text-slate-600" dir="ltr">{r.phone ?? "—"}</td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {formatJalaliDate(r.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-slate-500">هنوز نماینده‌ای ثبت‌نام نکرده است.</p>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: number | string; icon: typeof Users }) {
  return (
    <div className="rounded-2xl border border-white/60 bg-white/70 p-5 shadow-sm backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-3xl font-bold text-indigo-700">{value}</p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
