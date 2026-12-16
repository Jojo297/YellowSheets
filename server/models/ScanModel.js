const { DataTypes } = require("sequelize");
const { db } = require("../config/database");

// data barcode: tanggal + remarks (alasan)
const ScanModel = db.define(
  "scan",
  {
    barcode: { type: DataTypes.STRING, allowNull: false, unique: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    remarks: { type: DataTypes.STRING, allowNull: true },
  },
  { freezeTableName: true },
);

module.exports = ScanModel;
