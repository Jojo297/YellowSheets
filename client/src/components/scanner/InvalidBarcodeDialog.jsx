import { useEffect, useRef } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertDiamondIcon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  MinusSignCircleIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

const CHECK_STYLE = {
  true: { icon: CheckmarkCircle02Icon, color: "text-emerald-600" },
  false: { icon: CancelCircleIcon, color: "text-red-600" },
  null: { icon: MinusSignCircleIcon, color: "text-stone-300" },
};

// Pecah barcode jadi segmen berwarna: Employee ID | Date | Card No | Secret date | Secret month
function getSegments(error) {
  const { data, checks } = error;
  if (!data?.employeeId) return null;
  const failed = (key) => checks.find((c) => c.key === key)?.passed === false;
  const dateDigits = data.date.replaceAll("-", "");
  const prefix = data.employeeId + dateDigits + data.cardNumber;
  const rest = data.barcode.slice(prefix.length);
  const half = rest.length / 2;
  return [
    { label: "Employee ID", value: data.employeeId },
    { label: "Date", value: dateDigits, failed: failed("date") },
    { label: "Card No.", value: data.cardNumber },
    { label: "Secret date", value: rest.slice(0, half), failed: failed("secretDay") },
    { label: "Secret month", value: rest.slice(half), failed: failed("secretMonth") },
  ];
}

export default function InvalidBarcodeDialog({ error, barcode, onClose }) {
  const ref = useRef(null);
  const open = Boolean(error);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const segments = error ? getSegments(error) : null;

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="invalid-title"
      aria-describedby="invalid-reason"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={cn(
        "m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl border border-stone-200 bg-card p-0 text-stone-900 shadow-2xl",
        "backdrop:bg-stone-950/50 backdrop:backdrop-blur-[2px]",
        open && "animate-dialog-in",
      )}
    >
      {error && (
        <>
          <div className="h-1 bg-red-500" />
          <div className="px-6 pt-6">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 ring-8 ring-red-50/50">
                <HugeiconsIcon icon={AlertDiamondIcon} size={22} strokeWidth={2} />
              </div>
              <div className="min-w-0 pt-0.5">
                <h2 id="invalid-title" className="text-lg font-semibold tracking-tight">
                  Invalid barcode
                </h2>
                <p id="invalid-reason" className="mt-1 text-sm leading-relaxed text-stone-600">
                  {error.reason || error.message}
                </p>
              </div>
            </div>

            {/* barcode yang discan */}
            <div className="mt-5 rounded-xl border border-stone-200 bg-stone-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">Scanned value</p>
              {segments ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {segments.map((s) => (
                    <div
                      key={s.label}
                      className={cn(
                        "rounded-lg border px-2 py-1.5",
                        s.failed ? "border-red-200 bg-red-50" : "border-stone-200 bg-card",
                      )}
                    >
                      <p
                        className={cn(
                          "font-mono text-sm font-semibold tracking-wide",
                          s.failed ? "text-red-700" : "text-stone-900",
                        )}
                      >
                        {s.value}
                      </p>
                      <p className={cn("text-[10px] font-medium", s.failed ? "text-red-600" : "text-stone-400")}>
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 break-all font-mono text-sm font-semibold text-stone-900">{barcode}</p>
              )}
            </div>

            {/* daftar pengecekan */}
            {error.checks.length > 0 && (
              <ul className="mt-4 divide-y divide-stone-100">
                {error.checks.map((c) => {
                  const st = CHECK_STYLE[String(c.passed)];
                  return (
                    <li key={c.key} className="flex items-start gap-3 py-2.5">
                      <HugeiconsIcon icon={st.icon} size={18} className={cn("mt-0.5 shrink-0", st.color)} />
                      <div className="min-w-0">
                        <p className={cn("text-sm font-medium", c.passed === null ? "text-stone-400" : "text-stone-900")}>
                          {c.label}
                        </p>
                        {c.passed !== null && <p className="text-xs leading-relaxed text-stone-500">{c.detail}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-100 bg-stone-50/60 px-6 py-4">
            <p className="hidden items-center gap-1.5 text-xs text-stone-500 sm:flex">
              Press <Kbd>Enter</Kbd> to continue
            </p>
            <Button
              variant="primary"
              keepFocus={false}
              autoFocus
              onClick={onClose}
              className="w-full sm:w-auto"
            >
              Scan next
            </Button>
          </div>
        </>
      )}
    </dialog>
  );
}
