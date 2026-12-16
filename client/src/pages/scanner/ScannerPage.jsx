import { useRef, useState } from "react";
import { toast } from "sonner";
import AppHeader from "@/components/layout/AppHeader";
import ScanInput from "@/components/scanner/ScanInput";
import ScanResultCard from "@/components/scanner/ScanResultCard";
import ScanHistoryTable from "@/components/scanner/ScanHistoryTable";
import InvalidBarcodeDialog from "@/components/scanner/InvalidBarcodeDialog";
import { useScanBarcode } from "@/hooks/scan/useScanBarcode";
import { useScannerFocus } from "@/hooks/scan/useScannerFocus";
import { useScanHistory } from "@/hooks/scan/useScanHistory";
import { playError, playSuccess, playWarning } from "@/lib/sound";

export default function ScannerPage() {
  const inputRef = useRef(null);
  const { isFocused, focusInput } = useScannerFocus(inputRef);
  const history = useScanHistory();
  const scan = useScanBarcode();

  const [latest, setLatest] = useState(null);
  const [highlightId, setHighlightId] = useState(null);
  const [pending, setPending] = useState(0);
  const [invalid, setInvalid] = useState(null); // { barcode, error } -> popup barcode tidak valid

  const show = (data) => setLatest({ ...data, key: crypto.randomUUID(), at: new Date() });

  const handleScan = async (barcode) => {
    const existing = history.findByBarcode(barcode);
    if (existing) {
      playWarning();
      show({ ...existing, status: "duplicate" });
      setHighlightId(null);
      requestAnimationFrame(() => setHighlightId(existing.id));
      toast.warning(`${barcode} already scanned`);
      return;
    }

    setPending((n) => n + 1);
    try {
      const { data } = await scan.mutateAsync(barcode);
      const item = { ...data, id: crypto.randomUUID(), scannedAt: new Date().toISOString() };
      history.add(item);
      setHighlightId(item.id);
      show({ ...item, status: "success" });
      playSuccess();
    } catch (err) {
      playError();
      show({ barcode, status: "error", message: err.reason || err.message || "Scan failed" });
      if (err.isInvalidBarcode) setInvalid({ barcode, error: err });
      else toast.error(err.message || "Scan failed");
    } finally {
      setPending((n) => n - 1);
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      <AppHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <section className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Scan barcode</h1>
          <p className="mt-2 text-sm text-stone-500">
            Point the scanner at a barcode. Each scan is verified and added automatically.
          </p>
        </section>

        <div className="mt-8">
          <ScanInput
            ref={inputRef}
            onScan={handleScan}
            isFocused={isFocused}
            isLoading={pending > 0}
            hasError={latest?.status === "error"}
            errorKey={latest?.status === "error" ? latest.key : null}
          />
        </div>

        <div className="mt-10 space-y-6">
          <ScanResultCard result={latest} />
          <ScanHistoryTable
            items={history.items}
            highlightId={highlightId}
            onRemove={history.remove}
            onRestoreFocus={focusInput}
            onClear={() => {
              history.clear();
              setLatest(null);
            }}
          />
        </div>
      </main>

      <InvalidBarcodeDialog
        error={invalid?.error}
        barcode={invalid?.barcode}
        onClose={() => {
          setInvalid(null);
          requestAnimationFrame(focusInput);
        }}
      />

      <footer className="py-6 text-center text-xs text-stone-400">
        Tip: press <span className="font-medium text-stone-500">Esc</span> to clear the field.
      </footer>
    </div>
  );
}
