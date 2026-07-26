"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import PanelShell from "@/components/PanelShell";
import AdminLogin from "@/components/admin/AdminLogin";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || !user) return;
    // A logged-in representative should not see admin pages — bounce to their panel.
    if (user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-slate-400">در حال بارگذاری…</p>
      </main>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <main className="auth-bg flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <AdminLogin />
        </div>
      </main>
    );
  }

  return <PanelShell role="admin" title="پنل مدیریت" subtitle="مدیریت سامانه وام">{children}</PanelShell>;
}
