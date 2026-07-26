import type { InputHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function Field({
  label,
  error,
  icon: Icon,
  required,
  ...props
}: {
  label: string;
  error?: string;
  icon?: LucideIcon;
  required?: boolean;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
        )}
        <input
          {...props}
          className={`w-full rounded-xl border border-slate-300 bg-slate-50/80 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 focus:ring-indigo-200/60 ${
            Icon ? "pr-11" : "pr-4"
          } pl-4 ${
            error
              ? "border-red-300 focus:border-red-400"
              : "focus:border-indigo-400"
          }`}
        />
      </div>
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function TextArea({
  label,
  error,
  required,
  rows = 3,
  ...props
}: {
  label: string;
  error?: string;
  required?: boolean;
  rows?: number;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      <textarea
        {...props}
        rows={rows}
        className={`w-full rounded-xl border bg-slate-50/80 px-4 py-2.5 text-sm outline-none transition focus:ring-4 focus:ring-indigo-100 ${
          error
            ? "border-red-300 focus:border-red-400"
            : "border-slate-300 focus:border-indigo-400"
        }`}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function Button({
  children,
  loading,
  variant = "primary",
  icon: Icon,
  ...props
}: {
  children: ReactNode;
  loading?: boolean;
  variant?: "primary" | "ghost" | "danger";
  icon?: LucideIcon;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed";
  const styles = {
    primary:
      "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-300/50",
    ghost: "bg-white/60 text-slate-600 hover:bg-white/90 backdrop-blur",
    danger:
      "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200/60",
  }[variant];
  return (
    <button
      {...props}
      className={`${base} ${styles}`}
      disabled={loading || props.disabled}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      )}
      {!loading && Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function GlassCard({ children }: { children: ReactNode }) {
  return (
    <div className="w-full max-w-md rounded-3xl border border-white/60 bg-white/60 p-8 shadow-xl shadow-indigo-200/40 backdrop-blur-xl">
      {children}
    </div>
  );
}

export function Stepper({ current, total }: { current: number; total: number }) {
  return (
    <div className="mb-6 flex items-center justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all ${
            i + 1 <= current ? "w-14 bg-indigo-600" : "w-10 bg-slate-200"
          }`}
        />
      ))}
    </div>
  );
}

export function Alert({
  kind = "info",
  children,
}: {
  kind?: "info" | "error";
  children: ReactNode;
}) {
  const styles =
    kind === "error"
      ? "bg-red-50/80 text-red-700 border-red-200"
      : "bg-indigo-50/80 text-indigo-700 border-indigo-200";
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm backdrop-blur ${styles}`}>
      {children}
    </div>
  );
}
