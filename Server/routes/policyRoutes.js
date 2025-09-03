import express from "express";
import upload from "../middleware/policyUpload.js";
import {
  getPolicies,
  addPolicy,
  deletePolicy,
  viewPolicy,
} from "../controllers/policyControllers.js";

const router = express.Router();

router.get("/", getPolicies);
router.post("/upload", upload.array("files"), addPolicy);
router.delete("/:id", deletePolicy);
router.get("/view/:id", viewPolicy);

export default router;
