import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Profile() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editedDescription, setEditedDescription] = useState("");
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchMyVideos = async () => {
      try {
        const response = await api.get("/videos/my-videos", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setVideos(response.data);
      } catch (error) {
        setMessage("Videolar alınamadı.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyVideos();
  }, [token, navigate]);

  const handleDelete = async (videoId) => {
    const confirmed = window.confirm("Bu videoyu silmek istediğine emin misin?");
    if (!confirmed) return;

    try {
      await api.delete(`/videos/${videoId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setVideos((prev) => prev.filter((video) => video.id !== videoId));
    } catch (error) {
      alert(error.response?.data?.message || "Video silinemedi.");
    }
  };

  const startEditing = (video) => {
    setEditingId(video.id);
    setEditedDescription(video.description || "");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditedDescription("");
  };

  const saveDescription = async (videoId) => {
    try {
      setSavingId(videoId);

      const response = await api.patch(
        `/videos/${videoId}/description`,
        { description: editedDescription },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setVideos((prev) =>
        prev.map((video) =>
          video.id === videoId
            ? { ...video, description: response.data.video.description }
            : video
        )
      );

      setEditingId(null);
      setEditedDescription("");
    } catch (error) {
      alert(error.response?.data?.message || "Açıklama güncellenemedi.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="page-container page-section">
      <div className="section-header">
        <h1 className="section-title">Profil</h1>
        <p className="section-subtitle">
          Kullanıcı: <strong>{user?.username}</strong>
        </p>
      </div>

      {loading ? (
        <p>Yükleniyor...</p>
      ) : message ? (
        <div className="empty-state">{message}</div>
      ) : videos.length === 0 ? (
        <div className="empty-state">Henüz yüklediğin video yok.</div>
      ) : (
        <div className="card-grid">
          {videos.map((video) => {
            const thumbnailUrl = video.thumbnail_path
              ? `http://localhost:5000${video.thumbnail_path}`
              : "/video-placeholder.jpg";

            return (
              <div key={video.id} className="video-card">
                <Link to={`/video/${video.id}`} className="video-thumb-link">
                  <img
                    src={thumbnailUrl}
                    alt={video.title}
                    className="video-thumb"
                    onError={(e) => {
                      e.currentTarget.src = "/video-placeholder.jpg";
                    }}
                  />
                </Link>

                <h3 className="video-title">{video.title}</h3>

                {editingId === video.id ? (
                  <div className="profile-edit-box">
                    <textarea
                      className="form-textarea"
                      value={editedDescription}
                      onChange={(e) => setEditedDescription(e.target.value)}
                      placeholder="Video açıklamasını gir..."
                    />

                    <div className="profile-edit-actions">
                      <button
                        className="btn btn-primary"
                        onClick={() => saveDescription(video.id)}
                        disabled={savingId === video.id}
                      >
                        {savingId === video.id ? "Kaydediliyor..." : "Kaydet"}
                      </button>

                      <button
                        className="btn btn-secondary"
                        onClick={cancelEditing}
                        disabled={savingId === video.id}
                      >
                        Vazgeç
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="video-description">{video.description}</p>

                    <div className="profile-card-actions">
                      <button
                        className="btn btn-secondary"
                        onClick={() => startEditing(video)}
                      >
                        Açıklamayı Düzenle
                      </button>
                    </div>
                  </>
                )}

                <div className="video-actions">
                  <Link to={`/video/${video.id}`} className="watch-link">
                    İzle
                  </Link>

                  <button
                    onClick={() => handleDelete(video.id)}
                    className="btn btn-danger"
                  >
                    Sil
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Profile;