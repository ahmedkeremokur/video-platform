import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Upload() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      setMessage("Video yüklemek için giriş yapmalısın.");
      return;
    }

    if (!title || !video) {
      setMessage("Başlık ve video dosyası zorunludur.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("video", video);

    try {
      setLoading(true);
      setMessage("");

      const apiUrl = import.meta.env.VITE_API_URL;

      const response = await fetch(`${apiUrl}/videos/upload`, {
        method: "POST",
          headers: {
        Authorization: `Bearer ${token}`,
        },
      body: formData,
});

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Yükleme başarısız.");
      }

      setMessage("Video başarıyla yüklendi.");

      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (error) {
      setMessage(error.message || "Bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-shell">
      <div className="form-card">
        <h1 className="form-title">Video Yükle</h1>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Başlık</label>
            <input
              className="form-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Video başlığı"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Açıklama</label>
            <textarea
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Video açıklaması"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Video Dosyası</label>
            <input
              className="form-input"
              type="file"
              accept="video/*"
              onChange={(e) => setVideo(e.target.files[0])}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Yükleniyor..." : "Yükle"}
          </button>

          {message && <p className="form-message">{message}</p>}
        </form>
      </div>
    </div>
  );
}

export default Upload;