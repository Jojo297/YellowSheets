import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const pad = (n) => String(n).padStart(2, "0");

// Date | string -> "dd-mm-yyyy"
export function formatDate(value) {
  if (!value) return "-";
  if (typeof value === "string") {
    if (/^\d{2}-\d{2}-\d{4}$/.test(value)) return value; // sudah dd-mm-yyyy
    const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/); // yyyy-mm-dd, hindari geser zona waktu
    if (iso) return `${iso[3]}-${iso[2]}-${iso[1]}`;
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;
}

// Date -> "HH:mm:ss"
export function formatTime(value) {
  const date = value instanceof Date ? value : new Date(value);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
