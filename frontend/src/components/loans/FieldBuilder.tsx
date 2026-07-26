"use client";

import { Plus, Trash2 } from "lucide-react";
import { FILE_CATEGORIES, type FileCategory, type FieldType, type FormField } from "@/lib/loans";

export default function FieldBuilder({
  fields,
  onChange,
}: {
  fields: FormField[];
  onChange: (fields: FormField[]) => void;
}) {
  function update(i: number, patch: Partial<FormField>) {
    onChange(fields.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  }
  function toggleAccept(i: number, cat: FileCategory) {
    const cur = new Set(fields[i].accept ?? []);
    if (cur.has(cat)) cur.delete(cat);
    else cur.add(cat);
    update(i, { accept: Array.from(cur) });
  }
  function remove(i: number) {
    onChange(fields.filter((_, idx) => idx !== i));
  }
  function add() {
    onChange([
      ...fields,
      {
        key: `field_${Date.now()}`,
        label: "",
        type: "text",
        required: false,
      },
    ]);
  }

  return (
    <div className="space-y-3">
      {fields.map((field, i) => (
        <div
          key={i}
          className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">
              فیلد {i + 1}
            </span>
            <button
              type="button"
              onClick={() => remove(i)}
              className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
              حذف
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">عنوان فیلد</span>
              <input
                value={field.label}
                onChange={(e) => update(i, { label: e.target.value })}
                placeholder="مثلاً: کد ملی"
                className="w-full rounded-lg border border-slate-300 bg-slate-50/80 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">نوع فیلد</span>
              <select
                value={field.type}
                onChange={(e) => update(i, { type: e.target.value as FieldType })}
                className="w-full rounded-lg border border-slate-300 bg-slate-50/80 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="text">متن</option>
                <option value="number">عدد</option>
                <option value="tel">شماره تلفن</option>
                <option value="textarea">متن بلند</option>
                <option value="select">انتخاب از لیست</option>
                <option value="file">آپلود فایل / عکس</option>
              </select>
            </label>
            <label className="flex items-end gap-2 pb-1 sm:col-span-2">
              <input
                type="checkbox"
                checked={field.required}
                onChange={(e) => update(i, { required: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
              />
              <span className="text-sm text-slate-600">اجباری</span>
            </label>
          </div>

          {field.type === "select" && (
            <label className="mt-3 block">
              <span className="mb-1 block text-xs text-slate-500">
                گزینه‌ها (با کاما جدا کنید)
              </span>
              <input
                value={(field.options ?? []).join("، ")}
                onChange={(e) =>
                  update(i, {
                    options: e.target.value
                      .split(/[،,]/)
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="گزینه ۱، گزینه ۲"
                className="w-full rounded-lg border border-slate-300 bg-slate-50/80 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
          )}

          {field.type === "file" && (
            <div className="mt-3 rounded-xl border border-slate-200 bg-white/60 p-3">
              <span className="mb-2 block text-xs text-slate-500">
                فرمت‌های مجاز آپلود (حداقل یکی را انتخاب کنید)
              </span>
              <div className="flex flex-wrap gap-3">
                {FILE_CATEGORIES.map((cat) => {
                  const checked = (field.accept ?? []).includes(cat.key);
                  return (
                    <label key={cat.key} className="flex items-center gap-1.5 text-sm text-slate-600">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAccept(i, cat.key)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
                      />
                      {cat.label}
                    </label>
                  );
                })}
              </div>
              {(field.accept ?? []).length === 0 && (
                <p className="mt-2 text-xs text-amber-600">
                  اگر چیزی انتخاب نشود، همه فرمت‌های مجاز پیش‌فرض پذیرفته می‌شود.
                </p>
              )}
            </div>
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 py-3 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
      >
        <Plus className="h-5 w-5" />
        افزودن فیلد جدید
      </button>
    </div>
  );
}
