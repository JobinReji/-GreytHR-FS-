import multer from "multer";
import fs from "fs";
import path from "path";

const uploadDir = "orgChart";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const baseFile = path.join(uploadDir, "orgchart.png");

    // If orgchart.png exists, rename it with the next number
    if (fs.existsSync(baseFile)) {
      const files = fs.readdirSync(uploadDir);
      let maxNum = 0;

      files.forEach((f) => {
        const match = f.match(/^orgchart(\d+)\.png$/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) maxNum = num;
        }
      });

      // Rename old orgchart.png → orgchart<next>.png
      const newName = path.join(uploadDir, `orgchart${maxNum + 1}.png`);
      fs.renameSync(baseFile, newName);
    }

    // Always save new one as orgchart.png
    cb(null, "orgchart.png");
  },
});

const upload = multer({ storage });

export default upload;
