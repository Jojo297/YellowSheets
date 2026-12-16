const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const env = process.env.NODE_ENV || "development";
dotenv.config({ path: path.resolve(__dirname, `.env.${env}`) });

const { URL_CLIENT } = process.env;

// middleware
const app = express();
app.use(helmet());
app.use(morgan(env === "development" ? "dev" : "combined"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: [URL_CLIENT],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);
app.use("/public", express.static(path.join(__dirname, "public")));

// config db (hanya jika DB_DATABASE diisi)
const { connectDB } = require("./config/database");
if (process.env.DB_DATABASE) connectDB();

const PORT = process.env.PORT || 5000;

// route
app.use("/api/v1/scan", require("./routes/scanRoute"));

// 404 + error handler
app.use(require("./middleware/errorMiddleware").notFound);
app.use(require("./middleware/errorMiddleware").errorHandler);

app.listen(PORT, () => {
  console.log(`SERVER IS RUNNING IN MODE ${env} ON PORT ${PORT}`);
});
