const { Sequelize } = require("sequelize");
const { DB_DATABASE, DB_USERNAME, DB_PASSWORD, DB_HOST, DB_DIALECT, DB_PORT } = process.env;

const db = new Sequelize(DB_DATABASE || "", DB_USERNAME || "", DB_PASSWORD || "", {
  host: DB_HOST,
  port: DB_PORT,
  dialect: DB_DIALECT || "mssql",
  logging: false,
});

const connectDB = async () => {
  try {
    await db.authenticate();
    await db.sync();
    console.log("Connection has been established successfully.");
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
};

module.exports = {
  db,
  connectDB,
};
