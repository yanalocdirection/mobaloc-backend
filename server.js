import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import booqableRoutes from "./routes/booqable.js";
import authRoutes from "./routes/auth.routes.js";
import reservationsRoutes from "./routes/reservations.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API Mobaloc OK 🚀");
});

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "API test OK",
  });
});

app.use("/api/booqable", booqableRoutes);
app.use("/api", authRoutes);
app.use("/api/reservations", reservationsRoutes);

const PORT = process.env.PORT || 4000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
  console.log(
    "BOOQABLE_COMPANY_SLUG =",
    process.env.BOOQABLE_COMPANY_SLUG || "MANQUANT"
  );
  console.log(
    "BOOQABLE_API_KEY =",
    process.env.BOOQABLE_API_KEY ? "OK" : "MANQUANT"
  );
});