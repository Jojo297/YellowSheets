import { useCallback, useEffect, useState } from "react";

const INTERACTIVE = "button, a, input, textarea, select, dialog, [contenteditable='true'], [role='dialog'], [role='alertdialog']";

// Menjaga input scanner selalu fokus: saat load/refresh, saat window kembali aktif,
// saat klik area kosong, dan saat user menekan tombol di luar input.
export function useScannerFocus(inputRef) {
  const [isFocused, setIsFocused] = useState(false);

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [inputRef]);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    const onFocus = () => setIsFocused(true);
    const onBlur = () => setIsFocused(false);

    const onKeyDown = (e) => {
      if (document.activeElement === input) return;
      if (document.activeElement?.closest?.(INTERACTIVE)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length === 1 || e.key === "Enter") focusInput();
    };

    const onPointerUp = (e) => {
      if (e.target.closest?.(INTERACTIVE)) return;
      if (window.getSelection()?.toString()) return; // biarkan user menyeleksi/copy teks
      focusInput();
    };

    input.addEventListener("focus", onFocus);
    input.addEventListener("blur", onBlur);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerup", onPointerUp);
    window.addEventListener("focus", focusInput);

    focusInput();
    setIsFocused(document.activeElement === input);

    return () => {
      input.removeEventListener("focus", onFocus);
      input.removeEventListener("blur", onBlur);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("focus", focusInput);
    };
  }, [inputRef, focusInput]);

  return { isFocused, focusInput };
}
