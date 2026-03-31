require("dotenv").config();
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
  uploadVideo,
  getAllVideos,
  getVideoById,
  getMyVideos,
  deleteVideo,
  searchVideos,
  updateVideoDescription,
} = require("../controllers/videoController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.cwd(), process.env.DATA_DIR)
  : path.join(__dirname, "..", "data");

const uploadsDir = path.join(dataDir, "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [".mp4", ".webm", ".mov", ".mkv"];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Sadece video dosyaları yüklenebilir."));
  }
};

const upload = multer({ storage, fileFilter });

router.post("/upload", authMiddleware, upload.single("video"), uploadVideo);
router.get("/my-videos", authMiddleware, getMyVideos);
router.get("/search", searchVideos);
router.patch("/:id/description", authMiddleware, updateVideoDescription);
router.delete("/:id", authMiddleware, deleteVideo);
router.get("/", getAllVideos);
router.get("/:id", getVideoById);

module.exports = router;