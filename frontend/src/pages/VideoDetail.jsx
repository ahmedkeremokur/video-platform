import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

function VideoDetail() {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const response = await api.get(`/videos/${id}`);
        setVideo(response.data);
      } catch (err) {
        setError("Video getirilemedi.");
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [id]);

  if (loading) {
    return (
      <div className="page-container video-detail-layout">
        <div className="video-detail-panel">Yükleniyor...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container video-detail-layout">
        <div className="video-detail-panel">{error}</div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="page-container video-detail-layout">
        <div className="video-detail-panel">Video bulunamadı.</div>
      </div>
    );
  }

  const videoUrl = `http://localhost:5000${video.filepath}`;

  return (
    <div className="page-container video-detail-layout">
      <div className="video-detail-panel">
        <h1 className="video-detail-title">{video.title}</h1>
        <p className="video-detail-meta">
          Yükleyen: {video.uploader_name || "Bilinmiyor"}
        </p>

        <div className="video-wrapper">
          <video controls className="video-player">
            <source src={videoUrl} type="video/mp4" />
            Tarayıcınız video oynatmayı desteklemiyor.
          </video>
        </div>

        <p className="video-detail-description">{video.description}</p>
      </div>
    </div>
  );
}

export default VideoDetail;