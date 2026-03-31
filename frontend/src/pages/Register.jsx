import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post("/auth/register", form);
      setMessage(response.data.message);

      setTimeout(() => {
        navigate("/login");
      }, 900);
    } catch (error) {
      setMessage(error.response?.data?.message || "Kayıt başarısız.");
    }
  };

  return (
    <div className="form-shell">
      <div className="form-card">
        <h1 className="form-title">Kayıt Ol</h1>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Kullanıcı Adı</label>
            <input
              className="form-input"
              name="username"
              placeholder="Kullanıcı adınızı girin"
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              name="email"
              type="email"
              placeholder="ornek@mail.com"
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Şifre</label>
            <input
              className="form-input"
              name="password"
              type="password"
              placeholder="Şifre oluşturun"
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Kayıt Ol
          </button>

          {message && <p className="form-message">{message}</p>}
        </form>

        <p style={{ marginTop: "16px", color: "#6b7280" }}>
          Zaten hesabın var mı?{" "}
          <Link to="/login" style={{ color: "#2563eb", fontWeight: 700 }}>
            Giriş yap
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;