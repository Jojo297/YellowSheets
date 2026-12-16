const express = require("express");
const { getScanByBarcode } = require("../controllers/ScanController");

const router = express.Router();

router.get("/:barcode", getScanByBarcode);

module.exports = router;
