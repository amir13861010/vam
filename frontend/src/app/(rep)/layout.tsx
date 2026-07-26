"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import PanelShell from "@/components/PanelShell";

export default function RepLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/");
      return;
    }
    // An admin should not see representative pages — bounce to the admin panel.
    if (user.role !== "representative") {
      router.replace("/admin");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-slate-400">در حال بارگذاری…</p>
      </main>
    );
  }

  if (!user || user.role !== "representative") {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-slate-400">در حال انتقال به صفحه ورود…</p>
      </main>
    );
  }

  return (
    <PanelShell role="rep" title="پنل نماینده" subtitle="سامانه وام">
      {children}
    </PanelShell>
  );
}
