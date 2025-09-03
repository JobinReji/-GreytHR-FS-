import mongoose from "mongoose";

// keep some base fields (so queries stay consistent)
const employeeSchema = new mongoose.Schema(
  {
    empId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    designation: { type: String },
    gender: { type: String },
    dob: { type: Date },
    joinDate: { type: Date },
  },
  { strict: false }
); // 👈 unknown fields also stored

export default mongoose.model("Employee", employeeSchema, "employeelist");
