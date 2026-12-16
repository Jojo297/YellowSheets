const { verifyBarcode } = require("../library/verifyBarcode");

// GET /api/v1/scan/:barcode
// Verifikasi tanggal barcode dengan secret tanggal + secret bulan.
const getScanByBarcode = async (req, res) => {
  const barcode = String(req.params.barcode || "").trim();
  if (!barcode) {
    return res.status(400).json({ success: false, message: "Barcode is required" });
  }

  const result = verifyBarcode(barcode);

  if (!result.valid) {
    return res.status(422).json({
      success: false,
      message: "Invalid barcode",
      reason: result.reason,
      checks: result.checks,
      data: result.parsed,
    });
  }

  // TODO: ambil remarks dari database jika sudah ada, mis. ScanModel.findOne({ where: { barcode } })
  return res.status(200).json({
    success: true,
    data: { ...result.parsed, remarks: "Verified" },
    checks: result.checks,
  });
};

module.exports = { getScanByBarcode };
