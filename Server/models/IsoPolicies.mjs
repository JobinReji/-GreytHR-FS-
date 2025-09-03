// models/Document.mjs
import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {},
  { strict: false, timestamps: true, collection: "documents" }
);

export default mongoose.model("Document", documentSchema);
