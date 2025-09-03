import mongoose from "mongoose";

const logSchema = new mongoose.Schema({
  empId: String,
  LogDate: String, // "2025-08-20 9:51 AM"
  C1: String, // "In" or "Out"
});

export default mongoose.model("Log", logSchema, "log_aug");
