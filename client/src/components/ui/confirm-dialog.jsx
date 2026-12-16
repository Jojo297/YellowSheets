import { useEffect, useRef } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Dialog konfirmasi generik (native <dialog>).
// Fokus awal di tombol Cancel: Enter dari scanner tidak akan mengonfirmasi aksi berbahaya.
export function ConfirmDialog({
  open,
  icon,
  title,
  description,
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus(); // fokus awal selalu ke Cancel
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-description"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      // klik backdrop = batal
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      className={cn(
        "m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl border border-stone-200 bg-card p-0 text-stone-900 shadow-2xl",
        "backdrop:bg-stone-950/50 backdrop:backdrop-blur-[2px]",
        open && "animate-dialog-in",
      )}
    >
      {open && (
        <>
          <div className="px-6 pt-6">
            <div className="flex size-11 items-center justify-center rounded-full bg-red-50 text-red-600 ring-8 ring-red-50/50">
              <HugeiconsIcon icon={icon} size={22} strokeWidth={2} />
            </div>
            <h2 id="confirm-title" className="mt-5 text-lg font-semibold tracking-tight">
              {title}
            </h2>
            <p id="confirm-description" className="mt-1.5 text-sm leading-relaxed text-stone-600">
              {description}
            </p>
            {children}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-stone-100 bg-stone-50/60 px-6 py-4 sm:flex-row sm:justify-end">
            <Button ref={cancelRef} keepFocus={false} onClick={onCancel}>
              {cancelLabel}
            </Button>
            <Button variant="danger" keepFocus={false} onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </div>
        </>
      )}
    </dialog>
  );
}
