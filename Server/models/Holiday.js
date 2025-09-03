// models/Holiday.js
import mongoose from "mongoose";

const holidaySchema = new mongoose.Schema({
  Date: { type: String, required: true }, // format: YYYY-MM-DD
  Holiday: { type: String, required: true },
  Day: { type: String },
});

export default mongoose.model("Holiday", holidaySchema, "holiday_list");
