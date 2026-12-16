import { cn } from "@/lib/utils";

export function Kbd({ className, ...props }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-stone-200 border-b-2 bg-card px-1.5 font-mono text-[11px] font-medium text-stone-500",
        className,
      )}
      {...props}
    />
  );
}
