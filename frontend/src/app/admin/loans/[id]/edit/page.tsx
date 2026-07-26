"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import LoanForm from "@/components/loans/LoanForm";
import type { Loan } from "@/lib/loans";

export default function EditLoanPage() {
  const params = useParams<{ id: string }>();
  const [loan, setLoan] = useState<Loan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<{ loan: Loan }>(`/admin/loans/${params.id}`)
      .then((r) => setLoan(r.data.loan))
      .catch(() => setError("وام یافت نشد."))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <p className="text-slate-500">در حال بارگذاری…</p>;
  if (error || !loan) return <p className="text-red-600">{error ?? "خطا."}</p>;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-800">ویرایش وام</h2>
        <p className="text-sm text-slate-500">{loan.title}</p>
      </div>
      <LoanForm loan={loan} />
    </div>
  );
}
