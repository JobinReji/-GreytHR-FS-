import multer from "multer";
import fs from "fs";

// Ensure policyUploads/ exists
if (!fs.existsSync("policyUploads")) {
  fs.mkdirSync("policyUploads");
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "policyUploads/"),
  filename: (req, file, cb) => cb(null, file.originalname),
});

const upload = multer({ storage });

export default upload;
