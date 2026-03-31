const db = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Tüm alanlar zorunludur." });
    }

    db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, existingUser) => {
      if (err) {
        return res.status(500).json({ message: "Veritabanı hatası.", error: err.message });
      }

      if (existingUser) {
        return res.status(400).json({ message: "Bu email zaten kayıtlı." });
      }

      const password_hash = await bcrypt.hash(password, 10);

      db.run(
        `INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)`,
        [username, email, password_hash],
        function (insertErr) {
          if (insertErr) {
            return res.status(500).json({ message: "Kullanıcı oluşturulamadı.", error: insertErr.message });
          }

          res.status(201).json({
            message: "Kullanıcı başarıyla oluşturuldu.",
            user: {
              id: this.lastID,
              username,
              email,
            },
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ message: "Sunucu hatası.", error: error.message });
  }
};

const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email ve şifre zorunludur." });
  }

  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
    if (err) {
      return res.status(500).json({ message: "Veritabanı hatası.", error: err.message });
    }

    if (!user) {
      return res.status(400).json({ message: "Kullanıcı bulunamadı." });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({ message: "Şifre yanlış." });
    }

    const token = jwt.sign(
  {
    id: user.id,
    email: user.email,
    username: user.username,
  },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

    res.json({
      message: "Giriş başarılı.",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  });
};

module.exports = {
  register,
  login,
};