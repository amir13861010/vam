"use client";

import { FileUp } from "lucide-react";

// Renders a stored form_data value that points to an uploaded file.
// Shows an inline image preview for images, otherwise a download link.
export default function FileValue({ url, name }: { url: string; name?: string }) {
  if (!url) return <span className="text-slate-400">—</span>;
  const isImage = url.match(/\.(jpe?g|png|webp|gif)$/i);
  if (isImage) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className="inline-block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={name ?? "فایل"}
          className="max-h-28 rounded-lg border border-slate-200 object-contain"
        />
      </a>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline"
    >
      <FileUp className="h-4 w-4" />
      {name ?? "مشاهده فایل"}
    </a>
  );
}
