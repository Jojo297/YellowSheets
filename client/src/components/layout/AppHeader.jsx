import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { BarcodeIcon } from "@hugeicons/core-free-icons";
import { formatDate, formatTime } from "@/lib/utils";

function LiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="text-right leading-tight">
      <p className="font-mono text-sm font-medium tabular-nums text-stone-900">{formatTime(now)}</p>
      <p className="font-mono text-xs tabular-nums text-stone-500">{formatDate(now)}</p>
    </div>
  );
}

export default function AppHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-stone-200 bg-card/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-amber-400 text-stone-900 shadow-sm">
            <HugeiconsIcon icon={BarcodeIcon} size={20} strokeWidth={2} />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">YellowSheets</p>
            <p className="text-xs text-stone-500">Barcode Scanner Station</p>
          </div>
        </div>
        <LiveClock />
      </div>
    </header>
  );
}
