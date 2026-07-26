"use client";

import { useState } from "react";
import { FileUp, Loader2, Send, UploadCloud, X } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui";
import { formatFileSize, type FormField, Loan } from "@/lib/loans";

type UploadResponse = {
  url: string;
  path: string;
  name: string;
  size: number;
};

export default function DynamicRequestForm({
  loan,
  onDone,
}: {
  loan: Loan;
  onDone?: () => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const fields = loan.form_schema ?? [];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setLoading(true);
    try {
      await api.post(`/representative/loans/${loan.id}/request`, { form_data: values });
      onDone?.();
    } catch (err: unknown) {
      const data = (
        err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
      ).response?.data;
      if (data?.errors) {
        const fe: Record<string, string> = {};
        for (const [k, v] of Object.entries(data.errors)) fe[k] = v[0];
        setFieldErrors(fe);
      }
      setError(data?.message ?? "خطایی رخ داد.");
    } finally {
      setLoading(false);
    }
  }

  if (fields.length === 0) {
    return (
      <div className="rounded-2xl border border-white/60 bg-white/70 p-6 text-center text-slate-500 backdrop-blur-xl">
        این وام فرم درخواستی ندارد. مستقیماً درخواست دهید.
        <div className="mt-4">
          <Button loading={loading} onClick={submit} icon={Send}>ثبت درخواست</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-700 backdrop-blur">
          {error}
        </div>
      )}

      {fields.map((field) => (
        <FieldInput
          key={field.key}
          field={field}
          value={values[field.key] ?? ""}
          onChange={(v) => setValues((s) => ({ ...s, [field.key]: v }))}
          error={fieldErrors[`form_data.${field.key}`]}
        />
      ))}

      <Button type="submit" loading={loading} icon={Send} className="w-full">
        ثبت درخواست
      </Button>
    </form>
  );
}

function FieldInput({
  field,
  value,
  onChange,
  error,
}: {
  field: FormField;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const baseClass = `w-full rounded-xl border bg-slate-50/80 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:ring-4 focus:ring-indigo-100 ${
    error ? "border-red-300 focus:border-red-400" : "border-slate-300 focus:border-indigo-400"
  }`;

  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {field.label}
        {field.required && <span className="text-red-500"> *</span>}
      </span>

      {field.type === "textarea" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className={baseClass}
        />
      ) : field.type === "select" ? (
        <select value={value} onChange={(e) => onChange(e.target.value)} className={baseClass}>
          <option value="">— انتخاب کنید —</option>
          {(field.options ?? []).map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ) : field.type === "file" ? (
        <FileUpload
          value={value}
          accept={field.accept ?? []}
          onChange={onChange}
          error={error}
        />
      ) : (
        <input
          type={field.type === "tel" ? "tel" : field.type === "number" ? "number" : "text"}
          dir={field.type === "tel" || field.type === "number" ? "ltr" : "rtl"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={baseClass}
        />
      )}

      {field.type !== "file" && error && (
        <span className="mt-1 block text-xs text-red-600">{error}</span>
      )}
    </label>
  );
}

function FileUpload({
  value,
  accept,
  onChange,
  error,
}: {
  value: string;
  accept: string[];
  onChange: (v: string) => void;
  error?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [meta, setMeta] = useState<{ name: string; size: number } | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  // Map admin-configured categories to the HTML <input accept> hint.
  const acceptAttr = accept
    .map((c) =>
      c === "image"
        ? "image/*"
        : c === "pdf"
          ? ".pdf"
          : c === "word"
            ? ".doc,.docx"
            : c === "excel"
              ? ".xls,.xlsx"
              : "",
    )
    .filter(Boolean)
    .join(",");

  async function handleFile(file: File | null) {
    if (!file) return;
    setLocalError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (accept.length) {
        // send as repeated keys for the array validator
        for (const c of accept) fd.append("accept[]", c);
      }
      const res = await api.post<UploadResponse>("/representative/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange(res.data.url);
      setMeta({ name: res.data.name, size: res.data.size });
    } catch (err: unknown) {
      const data = (
        err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
      ).response?.data;
      setLocalError(data?.errors?.file?.[0] ?? data?.message ?? "آپلود ناموفق بود.");
    } finally {
      setUploading(false);
    }
  }

  const isImage = value.match(/\.(jpe?g|png|webp|gif)$/i);

  return (
    <div>
      {value ? (
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={meta?.name ?? "پیش‌نمایش"}
              className="mx-auto max-h-56 rounded-lg object-contain"
            />
          ) : (
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:underline"
            >
              <FileUp className="h-5 w-5" />
              {meta?.name ?? "مشاهده فایل"}
            </a>
          )}
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">
              {meta?.name} {meta?.size ? `— ${formatFileSize(meta.size)}` : ""}
            </span>
            <button
              type="button"
              onClick={() => {
                onChange("");
                setMeta(null);
              }}
              className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
            >
              <X className="h-3.5 w-3.5" />
              حذف فایل
            </button>
          </div>
        </div>
      ) : (
        <label
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-sm transition ${
            error || localError
              ? "border-red-300 bg-red-50/50 text-red-600"
              : "border-indigo-200 bg-indigo-50/40 text-indigo-600 hover:bg-indigo-50"
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              در حال آپلود…
            </>
          ) : (
            <>
              <UploadCloud className="h-5 w-5" />
              کلیک کنید یا فایل را اینجا رها کنید
            </>
          )}
          <input
            type="file"
            className="hidden"
            disabled={uploading}
            accept={acceptAttr || undefined}
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          />
        </label>
      )}
      {(error || localError) && (
        <span className="mt-1 block text-xs text-red-600">{error ?? localError}</span>
      )}
    </div>
  );
}
