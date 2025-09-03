import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import policyRoutes from "./routes/policyRoutes.js";
import summaryRoutes from "./routes/summary.js";
import deepDiveRoutes from "./routes/deepDiveView.js";
import path from "path";
import OrgChart from "./middleware/orgUpload.js";
import holidayRoutes from "./routes/holidayRoutes.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use(
  "/policyUploads",
  express.static(path.join(__dirname, "policyUploads"))
);

app.use("/orgChart", express.static(path.join(__dirname, "orgChart")));

// Simple test route
app.get("/", (req, res) => {
  res.send("API is running...");
});

app.use("/api/employees", employeeRoutes);
// ISO Policy Document Routes
app.use("/api/documents", policyRoutes);

app.use("/api/orgChart", OrgChart.single("file"), (req, res) => {
  res.json({ filePath: `/orgChart/${req.file.filename}` });
});

//login summary routes
app.use("/api/summary", summaryRoutes);
app.use("/api/deepDive", deepDiveRoutes);

app.use("/api/holidays", holidayRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
