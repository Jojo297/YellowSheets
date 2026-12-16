import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-stone-900 text-white hover:bg-stone-800",
  outline: "border border-stone-200 bg-card text-stone-700 hover:bg-stone-50 hover:text-stone-900",
  ghost: "text-stone-500 hover:bg-stone-100 hover:text-stone-900",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

const sizes = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-9 px-4 text-sm gap-2",
  icon: "size-8",
};

// keepFocus: tombol tidak mengambil fokus dari input scanner saat diklik
export function Button({ variant = "outline", size = "md", keepFocus = true, className, onMouseDown, ...props }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        if (keepFocus) e.preventDefault();
        onMouseDown?.(e);
      }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
