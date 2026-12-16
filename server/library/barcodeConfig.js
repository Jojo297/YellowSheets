// Konfigurasi format barcode:
//   employeeId + tanggal (ddmmyyyy) + nomor kartu + secret tanggal + secret bulan
// Contoh (EMPLOYEE_ID_LENGTH=6, SECRET_LENGTH=2):
//   940684 16122026 0012 K7 Q3  ->  "94068416122026" + "0012" + "K7" + "Q3"
// Nomor kartu boleh panjang berapa pun: secret dibaca dari BELAKANG barcode.

const EMPLOYEE_ID_LENGTH = 6;
const DATE_LENGTH = 8;
const SECRET_LENGTH = 2;

// PLACEHOLDER — ganti dengan key asli. Jangan pernah kirim nilai ini ke client.
// Key tanggal 1-31
const SECRET_DAY = {
  1: "K7", 2: "M2", 3: "X9", 4: "P4", 5: "B8", 6: "R1", 7: "T6", 8: "H3",
  9: "W5", 10: "C2", 11: "N7", 12: "D4", 13: "F9", 14: "J1", 15: "L6", 16: "Q8",
  17: "S3", 18: "V5", 19: "Y2", 20: "Z7", 21: "A4", 22: "E9", 23: "G1", 24: "U6",
  25: "H8", 26: "K3", 27: "M5", 28: "P2", 29: "R7", 30: "T4", 31: "W9",
};

// Key bulan 1-12
const SECRET_MONTH = {
  1: "Q3", 2: "L8", 3: "B5", 4: "F2", 5: "N9", 6: "D6",
  7: "X1", 8: "J4", 9: "V7", 10: "C3", 11: "S8", 12: "G5",
};

module.exports = { EMPLOYEE_ID_LENGTH, DATE_LENGTH, SECRET_LENGTH, SECRET_DAY, SECRET_MONTH };
