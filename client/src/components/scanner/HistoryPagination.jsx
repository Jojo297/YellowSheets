import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// [1, "…", 4, 5, 6, "…", 10]
function getPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ["…", p] : [p]));
}

export default function HistoryPagination({ page, totalPages, totalItems, pageSize, onChange }) {
  const from = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-stone-100 px-5 py-3 sm:flex-row">
      <p className="text-xs text-stone-500">
        Showing <span className="font-medium tabular-nums text-stone-900">{from}</span>–
        <span className="font-medium tabular-nums text-stone-900">{to}</span> of{" "}
        <span className="font-medium tabular-nums text-stone-900">{totalItems}</span>
      </p>

      {totalPages > 1 && (
        <nav className="flex items-center gap-1" aria-label="Pagination">
          <Button size="icon" variant="ghost" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)}>
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
          </Button>
          {getPages(page, totalPages).map((p, i) =>
            p === "…" ? (
              <span key={`gap-${i}`} className="w-8 text-center text-xs text-stone-400">
                …
              </span>
            ) : (
              <Button
                key={p}
                size="icon"
                variant={p === page ? "primary" : "ghost"}
                aria-current={p === page ? "page" : undefined}
                onClick={() => onChange(p)}
                className={cn("font-mono text-xs tabular-nums", p !== page && "text-stone-600")}
              >
                {p}
              </Button>
            ),
          )}
          <Button
            size="icon"
            variant="ghost"
            aria-label="Next page"
            disabled={page === totalPages}
            onClick={() => onChange(page + 1)}
          >
            <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
          </Button>
        </nav>
      )}
    </div>
  );
}
