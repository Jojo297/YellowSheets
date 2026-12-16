const {
  EMPLOYEE_ID_LENGTH,
  DATE_LENGTH,
  SECRET_LENGTH,
  SECRET_DAY,
  SECRET_MONTH,
} = require("./barcodeConfig");

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const BARCODE_PATTERN = new RegExp(
  `^(\\d{${EMPLOYEE_ID_LENGTH}})(\\d{${DATE_LENGTH}})([A-Za-z0-9]+)([A-Za-z0-9]{${SECRET_LENGTH}})([A-Za-z0-9]{${SECRET_LENGTH}})$`,
);

const FORMAT_HINT =
  `Employee ID (${EMPLOYEE_ID_LENGTH} digits) + date ddmmyyyy (${DATE_LENGTH} digits) + card number + ` +
  `secret date (${SECRET_LENGTH} chars) + secret month (${SECRET_LENGTH} chars)`;

const pad = (n) => String(n).padStart(2, "0");

// Memecah dan memverifikasi isi barcode.
// Hasil: { valid, parsed, checks: [{ key, label, passed, detail }], reason }
// Catatan: nilai secret yang benar TIDAK pernah dikembalikan.
const verifyBarcode = (rawBarcode) => {
  const barcode = String(rawBarcode || "").trim();
  const checks = [];
  const fail = (parsed, reason) => {
    const failed = checks.find((c) => c.passed === false);
    return { valid: false, parsed, checks, reason: reason || failed?.detail || "Invalid barcode" };
  };

  // 1. format
  const match = barcode.match(BARCODE_PATTERN);
  checks.push({
    key: "format",
    label: "Barcode format",
    passed: Boolean(match),
    detail: match
      ? "Structure matches the expected format."
      : `Expected: ${FORMAT_HINT}.`,
  });
  if (!match) {
    checks.push(
      { key: "date", label: "Date", passed: null, detail: "Skipped" },
      { key: "secretDay", label: "Secret date", passed: null, detail: "Skipped" },
      { key: "secretMonth", label: "Secret month", passed: null, detail: "Skipped" },
    );
    return fail({ barcode }, `Barcode structure is not recognized (${barcode.length} characters).`);
  }

  const [, employeeId, rawDate, cardNumber, secretDay, secretMonth] = match;
  const day = Number(rawDate.slice(0, 2));
  const month = Number(rawDate.slice(2, 4));
  const year = Number(rawDate.slice(4, 8));
  const parsed = {
    barcode,
    employeeId,
    cardNumber,
    date: `${pad(day)}-${pad(month)}-${year}`, // dd-mm-yyyy
  };

  // 2. tanggal valid di kalender
  const d = new Date(year, month - 1, day);
  const dateValid = d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
  checks.push({
    key: "date",
    label: "Date",
    passed: dateValid,
    detail: dateValid
      ? `${parsed.date} is a valid date.`
      : `"${rawDate.slice(0, 2)}-${rawDate.slice(2, 4)}-${rawDate.slice(4)}" is not a valid calendar date.`,
  });
  if (!dateValid) {
    checks.push(
      { key: "secretDay", label: "Secret date", passed: null, detail: "Skipped" },
      { key: "secretMonth", label: "Secret month", passed: null, detail: "Skipped" },
    );
    return fail(parsed);
  }

  // 3. secret tanggal
  const dayOk = SECRET_DAY[day]?.toUpperCase() === secretDay.toUpperCase();
  checks.push({
    key: "secretDay",
    label: "Secret date",
    passed: dayOk,
    detail: dayOk
      ? `Secret date matches day ${day}.`
      : `Secret date "${secretDay}" does not match day ${day}.`,
  });

  // 4. secret bulan
  const monthOk = SECRET_MONTH[month]?.toUpperCase() === secretMonth.toUpperCase();
  checks.push({
    key: "secretMonth",
    label: "Secret month",
    passed: monthOk,
    detail: monthOk
      ? `Secret month matches ${MONTH_NAMES[month - 1]}.`
      : `Secret month "${secretMonth}" does not match ${MONTH_NAMES[month - 1]}.`,
  });

  if (!dayOk && !monthOk) return fail(parsed, `Secret date and secret month do not match ${parsed.date}.`);
  if (!dayOk || !monthOk) return fail(parsed);
  return { valid: true, parsed, checks, reason: null };
};

module.exports = { verifyBarcode };
