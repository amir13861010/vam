"use client";

import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  List,
  LogOut,
  Menu,
  PlusCircle,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth";

export type NavItem = { label: string; href: string; icon: LucideIcon };
type NavSection = { title: string | null; items: NavItem[] };

const ADMIN_NAV: NavSection[] = [
  { title: null, items: [{ label: "داشبورد", href: "/admin", icon: LayoutDashboard }] },
  {
    title: "وام",
    items: [
      { label: "افزودن وام", href: "/admin/loans/new", icon: PlusCircle },
      { label: "لیست وام‌ها", href: "/admin/loans", icon: List },
    ],
  },
  { title: null, items: [{ label: "درخواست‌ها", href: "/admin/requests", icon: ClipboardList }] },
];

const REP_NAV: NavSection[] = [
  { title: null, items: [{ label: "داشبورد", href: "/dashboard", icon: LayoutDashboard }] },
  { title: "وام", items: [{ label: "وام‌ها", href: "/loans", icon: Wallet }] },
  { title: null, items: [{ label: "درخواست‌های من", href: "/my-requests", icon: ClipboardList }] },
];

export default function PanelShell({
  role,
  title,
  subtitle,
  children,
}: {
  role: "admin" | "rep";
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = role === "admin" ? ADMIN_NAV : REP_NAV;
  const displayName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.email || "کاربر";

  const SidebarContent = (
    <>
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-300">
          <Wallet className="h-5 w-5" />
        </div>
        <div>
          <p className="font-bold text-slate-900">وام</p>
          <p className="text-xs text-slate-500">{role === "admin" ? "پنل مدیریت" : "پنل نماینده"}</p>
        </div>
      </div>

      <nav className="mt-2 flex-1 overflow-y-auto px-3">
        {nav.map((section, si) => (
          <div key={si} className="mb-4">
            {section.title && (
              <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {section.title}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                      active
                        ? "bg-indigo-600 font-semibold text-white shadow-md shadow-indigo-200"
                        : "text-slate-600 hover:bg-indigo-50"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <div className="mb-2 rounded-xl bg-slate-50 px-3 py-2.5">
          <p className="text-xs text-slate-400">کاربر فعلی</p>
          <p className="truncate text-sm font-medium text-slate-700">{displayName}</p>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          <LogOut className="h-5 w-5" />
          خروج از حساب
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen w-full">
      {/* Desktop sidebar (right side in RTL) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-l border-white/60 bg-white/70 backdrop-blur-xl lg:flex">
        {SidebarContent}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col border-l border-white/60 bg-white/95 shadow-2xl backdrop-blur-xl transition-transform duration-300 lg:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <button
          onClick={() => setOpen(false)}
          className="absolute left-3 top-5 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>
        {SidebarContent}
      </aside>

      {/* Main content */}
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/60 bg-white/70 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            onClick={() => setOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Wallet className="h-4 w-4" />
            </div>
            <span className="font-bold text-slate-900">وام</span>
          </div>
        </header>

        {/* Desktop header */}
        <header className="hidden border-b border-white/60 bg-white/50 px-8 py-5 backdrop-blur-xl lg:block">
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
