import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  AlertCircleIcon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  CreditCardIcon,
  Note01Icon,
  ScanIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { cn, formatDate, formatTime } from "@/lib/utils";

const STATUS = {
  success: {
    icon: CheckmarkCircle02Icon,
    label: "Verified & added",
    wrap: "border-emerald-200",
    bar: "bg-emerald-500",
    tone: "text-emerald-700 bg-emerald-50",
  },
  duplicate: {
    icon: Alert02Icon,
    label: "Already scanned",
    wrap: "border-amber-200",
    bar: "bg-amber-400",
    tone: "text-amber-700 bg-amber-50",
  },
  error: {
    icon: AlertCircleIcon,
    label: "Invalid barcode",
    wrap: "border-red-200",
    bar: "bg-red-500",
    tone: "text-red-700 bg-red-50",
  },
};

function Field({ icon, label, children }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-stone-500">
        <HugeiconsIcon icon={icon} size={14} />
        {label}
      </p>
      <div className="mt-1.5 truncate text-lg font-medium text-stone-900">{children}</div>
    </div>
  );
}

export default function ScanResultCard({ result }) {
  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 px-6 py-10 text-center">
        <div className="flex size-11 items-center justify-center rounded-full bg-stone-100 text-stone-400">
          <HugeiconsIcon icon={ScanIcon} size={22} />
        </div>
        <p className="mt-3 text-sm font-medium text-stone-700">No scan yet</p>
        <p className="mt-1 text-sm text-stone-500">Scan a barcode — the result will appear here instantly.</p>
      </div>
    );
  }

  const s = STATUS[result.status];

  return (
    <div
      key={result.key}
      className={cn("relative animate-slide-in overflow-hidden rounded-2xl border bg-card shadow-sm", s.wrap)}
    >
      <span className={cn("absolute inset-y-0 left-0 w-1", s.bar)} />
      <div className="flex items-center justify-between gap-3 border-b border-stone-100 px-6 py-3">
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", s.tone)}>
          <HugeiconsIcon icon={s.icon} size={14} strokeWidth={2} />
          {s.label}
        </span>
        <span className="font-mono text-xs tabular-nums text-stone-400">{formatTime(result.at)}</span>
      </div>

      <div className="px-6 py-5">
        <p className="text-xs font-medium uppercase tracking-wider text-stone-500">Barcode</p>
        <p className="mt-1 break-all font-mono text-xl font-semibold tracking-wide text-stone-900">
          {result.barcode}
        </p>

        {result.status === "error" ? (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{result.message}</p>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">
            <Field icon={UserIcon} label="Employee ID">
              <span className="font-mono tabular-nums">{result.employeeId}</span>
            </Field>
            <Field icon={Calendar03Icon} label="Date">
              <span className="font-mono tabular-nums">{formatDate(result.date)}</span>
            </Field>
            <Field icon={CreditCardIcon} label="Card No.">
              <span className="font-mono tabular-nums">{result.cardNumber}</span>
            </Field>
            <Field icon={Note01Icon} label="Remarks">
              {result.remarks || "-"}
            </Field>
          </div>
        )}
      </div>
    </div>
  );
}
