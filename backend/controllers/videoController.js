require("dotenv").config();
const db = require("../db");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.cwd(), process.env.DATA_DIR)
  : path.join(__dirname, "..", "data");

const uploadsDir = path.join(dataDir, "uploads");
const thumbnailsDir = path.join(dataDir, "thumbnails");
const FFMPEG_PATH = process.env.FFMPEG_PATH || "ffmpeg";

fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(thumbnailsDir, { recursive: true });

function generateThumbnail(videoAbsolutePath, thumbnailAbsolutePath) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn(FFMPEG_PATH, [
      "-y",
      "-ss",
      "00:00:00.200",
      "-i",
      videoAbsolutePath,
      "-frames:v",
      "1",
      "-q:v",
      "2",
      thumbnailAbsolutePath,
    ]);

    let errorOutput = "";

    ffmpeg.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    ffmpeg.on("error", (err) => {
      reject(new Error(`FFmpeg başlatılamadı: ${err.message}`));
    });

    ffmpeg.on("close", (code) => {
      if (code !== 0) {
        return reject(
          new Error(errorOutput || `FFmpeg ${code} koduyla kapandı.`)
        );
      }

      if (!fs.existsSync(thumbnailAbsolutePath)) {
        return reject(new Error("Thumbnail dosyası oluşmadı."));
      }

      resolve();
    });
  });
}

const uploadVideo = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Video dosyası gerekli." });
    }

    if (!title) {
      return res.status(400).json({ message: "Video başlığı gerekli." });
    }

    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Yetkisiz erişim." });
    }

    const filename = req.file.filename;
    const filepath = `/uploads/${filename}`;
    const userId = req.user.id;

    const videoAbsolutePath = path.join(uploadsDir, filename);
    const thumbnailFilename = `${path.parse(filename).name}.jpg`;
    const thumbnailAbsolutePath = path.join(thumbnailsDir, thumbnailFilename);

    let thumbnailPath = null;

    try {
      await generateThumbnail(videoAbsolutePath, thumbnailAbsolutePath);
      thumbnailPath = `/thumbnails/${thumbnailFilename}`;
      console.log("Thumbnail oluşturuldu:", thumbnailPath);
    } catch (thumbError) {
      console.error("Thumbnail oluşturma hatası:", thumbError.message);
    }

    const query = `
      INSERT INTO videos (title, description, filename, filepath, user_id, thumbnail_path)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.run(
      query,
      [title, description || "", filename, filepath, userId, thumbnailPath],
      function (err) {
        if (err) {
          return res.status(500).json({
            message: "Veritabanına kayıt hatası.",
            error: err.message,
          });
        }

        res.status(201).json({
          message: "Video başarıyla yüklendi.",
          video: {
            id: this.lastID,
            title,
            description: description || "",
            filename,
            filepath,
            user_id: userId,
            thumbnail_path: thumbnailPath,
          },
        });
      }
    );
  } catch (error) {
    res.status(500).json({ message: "Sunucu hatası.", error: error.message });
  }
};

const getAllVideos = (req, res) => {
  const sort = (req.query.sort || "newest").toLowerCase();

  let orderBy = "videos.uploaded_at DESC";

  if (sort === "oldest") {
    orderBy = "videos.uploaded_at ASC";
  }

  const query = `
    SELECT videos.*, users.username AS uploader_name
    FROM videos
    LEFT JOIN users ON videos.user_id = users.id
    ORDER BY ${orderBy}
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({
        message: "Videolar alınamadı.",
        error: err.message,
      });
    }

    res.json(rows);
  });
};

const getVideoById = (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT videos.*, users.username AS uploader_name
    FROM videos
    LEFT JOIN users ON videos.user_id = users.id
    WHERE videos.id = ?
  `;

  db.get(query, [id], (err, row) => {
    if (err) {
      return res.status(500).json({
        message: "Video alınamadı.",
        error: err.message,
      });
    }

    if (!row) {
      return res.status(404).json({ message: "Video bulunamadı." });
    }

    res.json(row);
  });
};

const getMyVideos = (req, res) => {
  const userId = req.user.id;

  const query = `
    SELECT videos.*, users.username AS uploader_name
    FROM videos
    LEFT JOIN users ON videos.user_id = users.id
    WHERE videos.user_id = ?
    ORDER BY videos.uploaded_at DESC
  `;

  db.all(query, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({
        message: "Kullanıcının videoları alınamadı.",
        error: err.message,
      });
    }

    res.json(rows);
  });
};

const deleteVideo = (req, res) => {
  const userId = req.user.id;
  const videoId = req.params.id;

  db.get(`SELECT * FROM videos WHERE id = ?`, [videoId], (findErr, video) => {
    if (findErr) {
      return res.status(500).json({
        message: "Video kontrol edilemedi.",
        error: findErr.message,
      });
    }

    if (!video) {
      return res.status(404).json({ message: "Video bulunamadı." });
    }

    if (video.user_id !== userId) {
      return res.status(403).json({ message: "Bu videoyu silme yetkin yok." });
    }

    const videoAbsolutePath = path.join(
      dataDir,
      video.filepath.replace(/^\/+/, "")
    );

    const thumbnailAbsolutePath = video.thumbnail_path
      ? path.join(dataDir, video.thumbnail_path.replace(/^\/+/, ""))
      : null;

    db.run(`DELETE FROM videos WHERE id = ?`, [videoId], function (deleteErr) {
      if (deleteErr) {
        return res.status(500).json({
          message: "Video silinemedi.",
          error: deleteErr.message,
        });
      }

      if (fs.existsSync(videoAbsolutePath)) {
        try {
          fs.unlinkSync(videoAbsolutePath);
        } catch (fileErr) {
          console.error("Video dosyası silinemedi:", fileErr.message);
        }
      }

      if (thumbnailAbsolutePath && fs.existsSync(thumbnailAbsolutePath)) {
        try {
          fs.unlinkSync(thumbnailAbsolutePath);
        } catch (thumbErr) {
          console.error("Thumbnail silinemedi:", thumbErr.message);
        }
      }

      res.json({ message: "Video ve ilişkili dosyalar başarıyla silindi." });
    });
  });
};

const searchVideos = (req, res) => {
  const q = (req.query.q || "").trim();
  const sort = (req.query.sort || "relevant").toLowerCase();

  if (!q) {
    return res.json([]);
  }

  const exact = q.toLowerCase();
  const starts = `${exact}%`;
  const contains = `%${exact}%`;

  let orderBy = "relevance DESC, videos.uploaded_at DESC";

  if (sort === "newest") {
    orderBy = "videos.uploaded_at DESC";
  } else if (sort === "oldest") {
    orderBy = "videos.uploaded_at ASC";
  }

  const query = `
    SELECT
      videos.*,
      users.username AS uploader_name,
      (
        CASE
          WHEN LOWER(videos.title) = ? THEN 100
          WHEN LOWER(videos.title) LIKE ? THEN 80
          WHEN LOWER(videos.title) LIKE ? THEN 60
          WHEN LOWER(videos.description) LIKE ? THEN 30
          WHEN LOWER(COALESCE(users.username, '')) LIKE ? THEN 20
          ELSE 0
        END
      ) AS relevance
    FROM videos
    LEFT JOIN users ON videos.user_id = users.id
    WHERE
      LOWER(videos.title) LIKE ?
      OR LOWER(videos.description) LIKE ?
      OR LOWER(COALESCE(users.username, '')) LIKE ?
    ORDER BY ${orderBy}
  `;

  db.all(
    query,
    [exact, starts, contains, contains, contains, contains, contains, contains],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          message: "Arama yapılamadı.",
          error: err.message,
        });
      }

      res.json(rows);
    }
  );
};

const updateVideoDescription = (req, res) => {
  const userId = req.user.id;
  const videoId = req.params.id;
  const { description } = req.body;

  db.get(`SELECT * FROM videos WHERE id = ?`, [videoId], (findErr, video) => {
    if (findErr) {
      return res.status(500).json({
        message: "Video kontrol edilemedi.",
        error: findErr.message,
      });
    }

    if (!video) {
      return res.status(404).json({ message: "Video bulunamadı." });
    }

    if (video.user_id !== userId) {
      return res.status(403).json({ message: "Bu videoyu düzenleme yetkin yok." });
    }

    db.run(
      `UPDATE videos SET description = ? WHERE id = ?`,
      [description || "", videoId],
      function (updateErr) {
        if (updateErr) {
          return res.status(500).json({
            message: "Açıklama güncellenemedi.",
            error: updateErr.message,
          });
        }

        res.json({
          message: "Açıklama başarıyla güncellendi.",
          video: {
            ...video,
            description: description || "",
          },
        });
      }
    );
  });
};

module.exports = {
  uploadVideo,
  getAllVideos,
  getVideoById,
  getMyVideos,
  deleteVideo,
  searchVideos,
  updateVideoDescription,
};