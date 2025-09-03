import Document from "../models/IsoPolicies.mjs";
import path from "path";
import fs from "fs";
import { count } from "console";

// 📌 Get all policies
export const getPolicies = async (req, res) => {
  try {
    const policies = await Document.find().lean();

    // Group by team
    const grouped = policies.reduce((acc, doc) => {
      const team = doc.team || "Others";
      if (!acc[team]) acc[team] = [];
      acc[team].push({
        id: doc._id,
        count: acc[team].length + 1,
        title: doc.heading,
        subTitle: doc.subheading,
        file: `http://localhost:5000/policyUploads/${doc.filePath}`,
      });
      return acc;
    }, {});

    res.json(grouped);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📌 Add / Upload new policy (PDF already handled by multer)
// 📌 Add / Upload new policy (PDF handled by multer)
export const addPolicy = async (req, res) => {
  try {
    // ✅ If uploading multiple PDFs
    const files = req.files || (req.file ? [req.file] : []);
    if (!files.length) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const docs = files.map((file, i) => ({
      team: req.body[`team_${i}`],
      heading: req.body[`heading_${i}`],
      subheading: req.body[`subheading_${i}`] || "",
      filePath: file.filename,
      mimetype: file.mimetype,
      size: file.size,
    }));

    // ✅ Bulk insert into Mongo
    const saved = await Document.insertMany(docs);

    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    console.error("Policy upload error:", error);
    res.status(400).json({ message: error.message });
  }
};

// 📌 Delete policy
export const deletePolicy = async (req, res) => {
  try {
    const { id } = req.params;
    const policy = await Document.findById(id);
    if (!policy) return res.status(404).json({ message: "Policy not found" });

    // remove file from server
    if (policy.filePath) {
      const filePath = path.join(
        process.cwd(),
        "policyUploads",
        policy.filePath
      );
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await Document.findByIdAndDelete(id);
    res.json({ message: "Policy deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📌 View (download) PDF
export const viewPolicy = async (req, res) => {
  try {
    const { id } = req.params;
    const policy = await Document.findById(id);
    if (!policy) return res.status(404).json({ message: "Policy not found" });

    const filePath = path.join(process.cwd(), "policyUploads", policy.filePath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename=${policy.filePath}`);
    fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
