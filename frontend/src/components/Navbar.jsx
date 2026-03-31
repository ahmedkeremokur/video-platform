import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user") || "null");
    setUser(savedUser);
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          Video Platform
        </Link>

        <div className="navbar-right">
          <Link to="/upload" className="nav-link">
            Upload
          </Link>

          {user ? (
            <>
              <Link to="/profile" className="user-pill">
                Merhaba, {user.username}
              </Link>
              <button onClick={handleLogout} className="btn btn-primary">
                Çıkış Yap
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-link">
              Giriş Yap
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;