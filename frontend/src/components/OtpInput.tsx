"use client";

import { useEffect, useRef } from "react";
import type { LucideIcon } from "lucide-react";

export default function OtpInput({
  value,
  onChange,
  length = 4,
  icon: Icon,
}: {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  icon?: LucideIcon;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(length, " ").slice(0, length).split("");

  function setDigit(i: number, d: string) {
    const clean = d.replace(/\D/g, "");
    const arr = value.padEnd(length, " ").slice(0, length).split("");
    arr[i] = clean ? clean[clean.length - 1] : " ";
    const next = arr.join("").replace(/ /g, "");
    onChange(next);
    if (clean && i < length - 1) refs.current[i + 1]?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>, i: number) {
    if (e.key === "Backspace") {
      if (digits[i] && digits[i] !== " ") {
        // clear current
        const arr = value.padEnd(length, " ").slice(0, length).split("");
        arr[i] = " ";
        onChange(arr.join("").replace(/ /g, ""));
      } else if (i > 0) {
        refs.current[i - 1]?.focus();
        const arr = value.padEnd(length, " ").slice(0, length).split("");
        arr[i - 1] = " ";
        onChange(arr.join("").replace(/ /g, ""));
      }
    } else if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      refs.current[i - 1]?.focus();
    } else if (e.key === "ArrowRight" && i < length - 1) {
      e.preventDefault();
      refs.current[i + 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    refs.current[focusIdx]?.focus();
  }

  // Auto-focus first box on mount
  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-center gap-3" dir="ltr">
        {Array.from({ length }).map((_, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digits[i].trim()}
            onChange={(e) => setDigit(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            onPaste={handlePaste}
            className={`h-16 w-14 rounded-2xl border bg-slate-50/80 text-center text-2xl font-bold text-slate-900 outline-none transition focus:ring-4 focus:ring-indigo-200/60 ${
              digits[i].trim()
                ? "border-indigo-500 bg-indigo-50"
                : "border-slate-300"
            } focus:border-indigo-500`}
          />
        ))}
      </div>
      {Icon && (
        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <Icon className="h-3.5 w-3.5" />
          کد ۴ رقمی
        </p>
      )}
    </div>
  );
}
