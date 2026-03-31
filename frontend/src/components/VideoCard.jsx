import { Link } from "react-router-dom";

function VideoCard({ video }) {
  const thumbnailUrl = video.thumbnail_path
    ? `http://localhost:5000${video.thumbnail_path}`
    : "/video-placeholder.jpg";

  return (
    <div className="video-card">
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
      <p className="video-description">{video.description}</p>
      <p className="video-meta">
        Yükleyen: {video.uploader_name || "Bilinmiyor"}
      </p>

      <div className="video-actions">
        <Link to={`/video/${video.id}`} className="watch-link">
          İzle
        </Link>
      </div>
    </div>
  );
}

export default VideoCard;