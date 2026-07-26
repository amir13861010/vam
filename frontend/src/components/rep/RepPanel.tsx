"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Mail, Phone, User } from "lucide-react";
import api from "@/lib/api";
import { formatJalaliDate } from "@/lib/date";

type Dashboard = {
  user: {
    id: number;
    first_name: string | null;
    last_name: string | null;
    email: string | null;
    phone: string | null;
    created_at?: string;
  };
  stats: {
    title: string;
    welcome: string;
    items: { label: string; value: string }[];
  };
};

export default function RepDashboard() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<Dashboard>("/representative/dashboard")
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  const iconFor = (label: string) => {
    if (label.includes("ایمیل")) return Mail;
    if (label.includes("تماس")) return Phone;
    if (label.includes("عضویت")) return CalendarDays;
    return User;
  };

  if (loading) return <p className="text-slate-500">در حال بارگذاری…</p>;
  if (!data) return <p className="text-red-600">بارگذاری ناموفق بود.</p>;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/60 bg-white/70 p-6 shadow-sm backdrop-blur-xl">
        <p className="text-lg font-semibold text-indigo-700">{data.stats.welcome}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.stats.items.map((it) => {
          const Icon = iconFor(it.label);
          return (
            <div
              key={it.label}
              className="rounded-2xl border border-white/60 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition hover:shadow-md"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-xs text-slate-500">{it.label}</p>
              <p
                className="mt-1 font-medium text-slate-800"
                dir={it.label.includes("ایمیل") || it.label.includes("تماس") ? "ltr" : "rtl"}
              >
                {it.label.includes("عضویت") ? formatJalaliDate(it.value) : it.value}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
