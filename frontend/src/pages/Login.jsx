import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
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
      const response = await api.post("/auth/login", form);

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      setMessage("Giriş başarılı.");

      setTimeout(() => {
        navigate("/");
      }, 700);
    } catch (error) {
      setMessage(error.response?.data?.message || "Giriş başarısız.");
    }
  };

  return (
    <div className="form-shell">
      <div className="form-card">
        <h1 className="form-title">Giriş Yap</h1>

        <form onSubmit={handleSubmit}>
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
              placeholder="Şifrenizi girin"
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Giriş Yap
          </button>

          {message && <p className="form-message">{message}</p>}
        </form>

        <p style={{ marginTop: "16px", color: "#6b7280" }}>
          Hesabın yok mu?{" "}
          <Link to="/register" style={{ color: "#2563eb", fontWeight: 700 }}>
            Kayıt ol
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;