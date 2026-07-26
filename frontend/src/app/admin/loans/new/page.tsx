"use client";

import LoanForm from "@/components/loans/LoanForm";

export default function NewLoanPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="text-center">
        <h2 className="text-lg font-bold text-slate-800">افزودن وام جدید</h2>
        <p className="text-sm text-slate-500">اطلاعات وام و فرم درخواست نماینده را تعریف کنید</p>
      </div>
      <LoanForm />
    </div>
  );
}
