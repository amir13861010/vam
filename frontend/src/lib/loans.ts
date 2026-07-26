export type FieldType = "text" | "number" | "tel" | "textarea" | "select" | "file";

// Allowed file categories for upload fields. Admin picks which apply per field.
export type FileCategory = "image" | "pdf" | "word" | "excel";

export const FILE_CATEGORIES: { key: FileCategory; label: string }[] = [
  { key: "image", label: "تصویر (jpg, png, webp, gif)" },
  { key: "pdf", label: "PDF" },
  { key: "word", label: "Word (doc, docx)" },
  { key: "excel", label: "Excel (xls, xlsx)" },
];

export type FormField = {
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  options?: string[];
  placeholder?: string;
  accept?: FileCategory[];
};

export type Loan = {
  id: number;
  title: string;
  description: string | null;
  amount: number | null;
  conditions: string | null;
  repayment_period: string | null;
  status: "active" | "inactive";
  form_schema: FormField[] | null;
  created_at?: string;
  deleted_at?: string | null;
};

export type RequestStatus = "pending" | "approved" | "rejected";

export type LoanRequest = {
  id: number;
  loan_id: number;
  user_id: number;
  form_data: Record<string, string | number> | null;
  status: RequestStatus;
  rejection_reason: string | null;
  created_at?: string;
  loan?: { id: number; title: string; amount: number | null; form_schema?: FormField[] | null; deleted_at?: string | null };
  user?: {
    id: number;
    first_name: string | null;
    last_name: string | null;
    phone: string | null;
    email: string | null;
  };
};

// Resolve a form_data key to its Persian label using the loan's form schema.
export function fieldLabel(schema: FormField[] | null | undefined, key: string): string {
  const f = (schema ?? []).find((x) => x.key === key);
  return f?.label ?? key;
}

// Whether a given form_data key refers to a file-upload field.
export function isFileField(schema: FormField[] | null | undefined, key: string): boolean {
  const f = (schema ?? []).find((x) => x.key === key);
  return f?.type === "file";
}

// Human-readable file size.
export function formatFileSize(bytes: number | undefined | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatAmount(n: number | null | undefined): string {
  if (n == null) return "—";
  return n.toLocaleString("fa-IR");
}

export const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "در انتظار",
  approved: "تایید شده",
  rejected: "رد شده",
};

export const STATUS_STYLES: Record<RequestStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};
