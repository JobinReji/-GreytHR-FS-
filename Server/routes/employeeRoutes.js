import express from "express";
import upload from "../middleware/upload.js";
import {
  getEmployees,
  addEmployee,
  updateEmployee,
  deleteEmployee,
  uploadEmployees,
  downloadEmployees,
} from "../controllers/employeeController.js";

const router = express.Router();

// CRUD
router.get("/", getEmployees);
router.post("/", addEmployee);
router.put("/:id", updateEmployee);
router.delete("/:id", deleteEmployee);

// Excel Upload/Download
router.post("/upload", upload.single("file"), uploadEmployees);
router.get("/download", downloadEmployees);

export default router;
