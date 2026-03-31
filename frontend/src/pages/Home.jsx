import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import VideoCard from "../components/VideoCard";

function Home() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("relevant");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);

        let response;

        if (search.trim()) {
          response = await api.get(
            `/videos/search?q=${encodeURIComponent(search)}&sort=${encodeURIComponent(sort)}`
          );
        } else {
          const fallbackSort = sort === "relevant" ? "newest" : sort;
          response = await api.get(`/videos?sort=${encodeURIComponent(fallbackSort)}`);
        }

        setVideos(response.data);
        setError("");
      } catch (err) {
        setError("Videolar alınamadı.");
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(() => {
      fetchVideos();
    }, 250);

    return () => clearTimeout(timeout);
  }, [search, sort]);

  const stats = useMemo(() => {
    const myVideos = user
      ? videos.filter((video) => video.uploader_name === user.username).length
      : 0;

    return {
      total: videos.length,
      mine: myVideos,
    };
  }, [videos, user]);

  return (
    <div className="page-container page-section">
      <section className="home-hero">
        <div className="home-hero-main">
          <span className="hero-badge">
            {user ? `Hoş geldin, ${user.username}` : "Video Platform"}
          </span>

          <h1 className="home-hero-title">
            {user
              ? "Videolarını yönet, yenilerini yükle ve içeriklerini keşfet"
              : "Videoları keşfet, hesabınla yükle ve kendi alanını oluştur"}
          </h1>

          <p className="home-hero-text">
            {user
              ? "Profilinden kendi videolarını görebilir, yeni videolar yükleyebilir ve içeriklerini yönetebilirsin."
              : "Platformdaki videoları inceleyebilir, giriş yaptıktan sonra kendi videolarını yükleyebilirsin."}
          </p>

          <div className="home-hero-actions">
            <Link to="/upload" className="btn btn-primary">
              Video Yükle
            </Link>

            {user ? (
              <Link to="/profile" className="btn btn-secondary">
                Profilime Git
              </Link>
            ) : (
              <Link to="/login" className="btn btn-secondary">
                Giriş Yap
              </Link>
            )}
          </div>
        </div>

        <div className="home-hero-side">
          <div className="hero-stat-card">
            <span className="hero-stat-label">Toplam video</span>
            <strong className="hero-stat-value">{stats.total}</strong>
          </div>

          <div className="hero-stat-card">
            <span className="hero-stat-label">Benim videolarım</span>
            <strong className="hero-stat-value">{stats.mine}</strong>
          </div>

          <div className="hero-stat-card">
            <span className="hero-stat-label">Sıralama</span>
            <strong className="hero-stat-value hero-stat-value-small">
              {sort === "relevant"
                ? "En alakalı"
                : sort === "newest"
                ? "En yeni"
                : "En eski"}
            </strong>
          </div>
        </div>
      </section>

      <div className="section-header">
        <h2 className="section-title">Videolar</h2>
        <p className="section-subtitle">
          Başlık, açıklama veya kullanıcı adına göre arama yapabilirsin.
        </p>
      </div>

      <div className="search-toolbar">
        <div className="search-bar-wrap">
          <input
            type="text"
            className="search-input"
            placeholder="Başlık, açıklama veya kullanıcı adına göre ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="relevant">En alakalı</option>
          <option value="newest">En yeni</option>
          <option value="oldest">En eski</option>
        </select>
      </div>

      {loading ? (
        <p>Yükleniyor...</p>
      ) : error ? (
        <div className="empty-state">{error}</div>
      ) : videos.length === 0 ? (
        <div className="empty-state">
          {search.trim()
            ? "Aramana uygun video bulunamadı."
            : "Henüz video yok."}
        </div>
      ) : (
        <div className="card-grid">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;