// Membuat barcode valid untuk testing.
// Pemakaian: npm run barcode:generate -- <employeeId> <ddmmyyyy> <cardNumber>
// Contoh   : npm run barcode:generate -- 940684 16122026 0012
const { SECRET_DAY, SECRET_MONTH } = require("../library/barcodeConfig");
const { verifyBarcode } = require("../library/verifyBarcode");

const [employeeId, date, cardNumber] = process.argv.slice(2);
if (!employeeId || !date || !cardNumber) {
  console.error("Usage: npm run barcode:generate -- <employeeId> <ddmmyyyy> <cardNumber>");
  process.exit(1);
}

const day = Number(date.slice(0, 2));
const month = Number(date.slice(2, 4));
const barcode = `${employeeId}${date}${cardNumber}${SECRET_DAY[day] ?? "??"}${SECRET_MONTH[month] ?? "??"}`;
const result = verifyBarcode(barcode);

console.log(barcode);
if (!result.valid) console.error(`warning: ${result.reason}`);
