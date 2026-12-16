import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  Delete02Icon,
  Download04Icon,
  InformationCircleIcon,
  Search01Icon,
  TaskDone01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import HistoryPagination from "@/components/scanner/HistoryPagination";
import { cn, formatDate, formatTime } from "@/lib/utils";

const PAGE_SIZE = 10;

function exportCsv(items) {
  const escape = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const rows = [
    ["No", "Barcode", "Employee ID", "Date", "Card No", "Remarks", "Scanned At"],
    ...items.map((item) => [
      item.no,
      item.barcode,
      item.employeeId,
      formatDate(item.date),
      item.cardNumber,
      item.remarks,
      `${formatDate(item.scannedAt)} ${formatTime(item.scannedAt)}`,
    ]),
  ];
  const blob = new Blob([rows.map((r) => r.map(escape).join(",")).join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `scan-history-${formatDate(new Date())}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// teks yang bisa dicari untuk satu baris (semua kolom tabel)
const searchText = (item) =>
  [
    item.barcode,
    item.employeeId,
    formatDate(item.date),
    item.cardNumber,
    item.remarks,
    formatTime(item.scannedAt),
  ]
    .join(" ")
    .toLowerCase();

export default function ScanHistoryTable({ items, highlightId, onRemove, onClear, onRestoreFocus }) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  // nomor urut tetap (berdasarkan urutan scan), tidak berubah saat difilter
  const numbered = useMemo(() => items.map((item, i) => ({ ...item, no: items.length - i })), [items]);

  const filtered = useMemo(() => {
    if (!deferredQuery) return numbered;
    const terms = deferredQuery.split(/\s+/);
    return numbered.filter((item) => {
      const text = searchText(item);
      return terms.every((t) => text.includes(t));
    });
  }, [numbered, deferredQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // kembali ke halaman 1 saat keyword berubah
  useEffect(() => setPage(1), [deferredQuery]);

  // lompat ke halaman yang berisi baris yang baru discan / duplikat
  useEffect(() => {
    if (!highlightId) return;
    const index = filtered.findIndex((i) => i.id === highlightId);
    if (index >= 0) setPage(Math.floor(index / PAGE_SIZE) + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightId]);

  const closeConfirm = () => {
    setConfirmClear(false);
    requestAnimationFrame(() => onRestoreFocus?.());
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-stone-200 bg-card shadow-sm">
      <div className="flex flex-col gap-3 border-b border-stone-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-stone-900">Scan history</h2>
          <span className="rounded-full bg-stone-100 px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-stone-600">
            {items.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={() => exportCsv(filtered)} disabled={!filtered.length}>
            <HugeiconsIcon icon={Download04Icon} size={14} />
            Export CSV
          </Button>
          <Button
            size="sm"
            disabled={!items.length}
            onClick={() => setConfirmClear(true)}
            className="hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <HugeiconsIcon icon={Delete02Icon} size={14} />
            Clear all
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        icon={Delete02Icon}
        title="Clear scan history?"
        description="All scanned records will be permanently removed from this device. This action cannot be undone."
        confirmLabel={`Clear ${items.length} ${items.length === 1 ? "record" : "records"}`}
        onCancel={closeConfirm}
        onConfirm={() => {
          onClear();
          setQuery("");
          closeConfirm();
        }}
      >
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
          <div className="flex size-10 shrink-0 flex-col items-center justify-center rounded-lg bg-card font-mono text-sm font-semibold tabular-nums text-stone-900 shadow-sm ring-1 ring-stone-200">
            {items.length}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-stone-900">
              {items.length === 1 ? "record" : "records"} will be deleted
            </p>
            <p className="truncate text-xs text-stone-500">
              {items.length > 0 && `${formatDate(items.at(-1).scannedAt)} – ${formatDate(items[0].scannedAt)}`}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-amber-50 p-3 text-amber-800">
          <HugeiconsIcon icon={InformationCircleIcon} size={16} className="mt-0.5 shrink-0" />
          <p className="flex-1 text-xs leading-relaxed">
            Need a copy? Export the history before clearing it.{" "}
            <button
              type="button"
              onClick={() => exportCsv(numbered)}
              className="font-semibold underline decoration-amber-400 underline-offset-2 hover:decoration-amber-700"
            >
              Export CSV
            </button>
          </p>
        </div>
      </ConfirmDialog>

      {items.length > 0 && (
        <div className="border-b border-stone-100 px-5 py-3">
          <label className="flex h-9 items-center gap-2 rounded-lg border border-stone-200 bg-card px-3 transition focus-within:border-amber-400 focus-within:ring-4 focus-within:ring-amber-400/15">
            <HugeiconsIcon icon={Search01Icon} size={16} className="shrink-0 text-stone-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setQuery("");
                  onRestoreFocus?.(); // kembali ke input scanner
                }
              }}
              placeholder="Search employee ID, date, card no., remarks…"
              aria-label="Search scan history"
              autoComplete="off"
              spellCheck={false}
              className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="rounded text-stone-400 hover:text-stone-700"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={14} />
              </button>
            )}
          </label>
        </div>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <HugeiconsIcon icon={TaskDone01Icon} size={28} className="text-stone-300" />
          <p className="mt-3 text-sm text-stone-500">Verified scans will be listed here.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <HugeiconsIcon icon={Search01Icon} size={28} className="text-stone-300" />
          <p className="mt-3 text-sm font-medium text-stone-700">No results for “{query.trim()}”</p>
          <Button size="sm" variant="ghost" className="mt-2" onClick={() => setQuery("")}>
            Clear search
          </Button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-stone-50 text-left text-xs font-medium uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="w-14 px-5 py-2.5">No</th>
                  <th className="px-3 py-2.5">Employee ID</th>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Card No.</th>
                  <th className="px-3 py-2.5">Remarks</th>
                  <th className="px-3 py-2.5">Scanned at</th>
                  <th className="w-12 px-3 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((item) => (
                  <tr
                    key={item.id}
                    className={cn(
                      "group transition-colors hover:bg-stone-50",
                      item.id === highlightId && "animate-flash",
                    )}
                  >
                    <td className="px-5 py-3 font-mono text-xs tabular-nums text-stone-400">{item.no}</td>
                    <td className="px-3 py-3">
                      <p className="font-mono font-medium text-stone-900">{item.employeeId}</p>
                      <p className="max-w-[180px] truncate font-mono text-[11px] text-stone-400" title={item.barcode}>
                        {item.barcode}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-mono tabular-nums text-stone-700">
                      {formatDate(item.date)}
                    </td>
                    <td className="px-3 py-3 font-mono tabular-nums text-stone-700">{item.cardNumber}</td>
                    <td className="px-3 py-3 text-stone-700">{item.remarks || "-"}</td>
                    <td className="whitespace-nowrap px-3 py-3 font-mono text-xs tabular-nums text-stone-500">
                      {formatTime(item.scannedAt)}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${item.barcode}`}
                        onClick={() => onRemove(item.id)}
                        className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                      >
                        <HugeiconsIcon icon={Cancel01Icon} size={16} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <HistoryPagination
            page={currentPage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onChange={setPage}
          />
        </>
      )}
    </section>
  );
}
