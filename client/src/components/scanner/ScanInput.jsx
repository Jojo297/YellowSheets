import { forwardRef, useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { BarcodeScanIcon } from "@hugeicons/core-free-icons";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

// Scanner mengetik sangat cepat (< ~50ms per karakter). Jika scanner tidak mengirim Enter,
// input otomatis di-submit setelah jeda singkat. Ketikan manual tetap butuh Enter.
const SCANNER_KEY_INTERVAL = 50;
const AUTO_SUBMIT_DELAY = 150;
const MIN_AUTO_LENGTH = 4;

const ScanInput = forwardRef(function ScanInput({ onScan, isFocused, isLoading, hasError, errorKey }, ref) {
  const [value, setValue] = useState("");
  const formRef = useRef(null);

  // goyang input setiap kali scan gagal
  useEffect(() => {
    if (!errorKey) return;
    formRef.current?.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }],
      { duration: 320, easing: "ease-in-out" },
    );
  }, [errorKey]);
  const burst = useRef({ last: 0, fast: false });
  const timer = useRef(null);

  const submit = (raw) => {
    clearTimeout(timer.current);
    const code = raw.trim();
    setValue("");
    burst.current = { last: 0, fast: false };
    if (code) onScan(code);
  };

  const handleChange = (e) => {
    const next = e.target.value;
    const now = performance.now();
    const b = burst.current;
    b.fast = next.length <= 1 ? true : b.fast && now - b.last < SCANNER_KEY_INTERVAL;
    b.last = now;
    setValue(next);

    clearTimeout(timer.current);
    if (b.fast && next.trim().length >= MIN_AUTO_LENGTH) {
      timer.current = setTimeout(() => submit(next), AUTO_SUBMIT_DELAY);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      submit(value);
    } else if (e.key === "Escape") {
      clearTimeout(timer.current);
      setValue("");
    }
  };

  return (
    <div className="w-full">
      <form
        ref={formRef}
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
        className={cn(
          "group relative flex h-16 items-center rounded-2xl border-2 bg-card px-5 transition-all",
          isFocused
            ? "border-amber-400 ring-[6px] ring-amber-400/20"
            : "border-stone-200 shadow-sm",
          hasError && "border-red-400 ring-[6px] ring-red-400/20",
        )}
      >
        <HugeiconsIcon
          icon={BarcodeScanIcon}
          size={24}
          className={cn("shrink-0 transition-colors", isFocused ? "text-amber-500" : "text-stone-400")}
        />
        <input
          ref={ref}
          autoFocus
          type="text"
          name="scan-barcode-field"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Scan barcode here…"
          aria-label="Barcode"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="done"
          data-lpignore="true"
          data-1p-ignore="true"
          data-form-type="other"
          className="h-full min-w-0 flex-1 bg-transparent px-4 font-mono text-xl tracking-wide text-stone-900 outline-none placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-stone-400"
        />
        {isLoading ? (
          <span className="size-5 shrink-0 animate-spin rounded-full border-2 border-stone-200 border-t-amber-500" />
        ) : (
          <Kbd className="hidden sm:inline-flex">Enter ↵</Kbd>
        )}
      </form>

      <div className="mt-3 flex items-center justify-center gap-2 text-sm" aria-live="polite">
        <span className="relative flex size-2.5">
          {isFocused && (
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          )}
          <span
            className={cn("relative inline-flex size-2.5 rounded-full", isFocused ? "bg-emerald-500" : "bg-amber-500")}
          />
        </span>
        {isFocused ? (
          <span className="text-stone-600">Ready — waiting for scanner input</span>
        ) : (
          <span className="text-stone-600">
            Scanner paused. <span className="font-medium text-stone-900">Click anywhere</span> or start scanning to
            resume.
          </span>
        )}
      </div>
    </div>
  );
});

export default ScanInput;
