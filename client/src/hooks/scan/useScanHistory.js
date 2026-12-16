import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "scanHistory:v2";

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// Riwayat scan disimpan di localStorage supaya tidak hilang saat refresh
export function useScanHistory() {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage penuh / diblokir: abaikan
    }
  }, [items]);

  const add = useCallback((item) => setItems((prev) => [item, ...prev]), []);
  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);
  const findByBarcode = useCallback((barcode) => items.find((i) => i.barcode === barcode), [items]);

  return { items, add, remove, clear, findByBarcode };
}
