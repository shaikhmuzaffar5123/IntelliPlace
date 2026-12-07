import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { clearAuthSession, dashboardPathForRole, useAuthState } from "./auth";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthState();

  const handleLogout = () => {
    clearAuthSession();
    navigate("/login");
  };

  const dashboardPath = dashboardPathForRole(user?.role);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo-group">
          <div className="logo-icon">I</div>
          <span className="logo-text">
            Intelli<span className="teal-text">Place</span>
          </span>
        </Link>

        <div className="nav-links">
          <Link to="/internship">Internships</Link>

          <Link to="/AiAssistant">AI- Assistant⚡</Link>
          {isAuthenticated && <Link to={dashboardPath}>Dashboard</Link>}
          <Link to="/feedback">Feedback</Link>
        </div>

        <div className="nav-actions">
          {isAuthenticated ? (
            <div className="nav-user">
              <div className="nav-avatar">
                {user.full_name?.charAt(0).toUpperCase()}
              </div>
              <span className="nav-username">{user.full_name}</span>
              <button className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary">
              Sign In
            </Link>
          )}
        </div>
        <button
          className="mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>
      {menuOpen && (
        <div className="mobile-menu">
          <Link to="/internship" onClick={() => setMenuOpen(false)}>
            Internships
          </Link>

          <Link to="/AiAssistant" onClick={() => setMenuOpen(false)}>
            AI- Assistant⚡
          </Link>

          {isAuthenticated && (
            <Link to={dashboardPath} onClick={() => setMenuOpen(false)}>
              Dashboard
            </Link>
          )}

          <Link to="/feedback" onClick={() => setMenuOpen(false)}>
            Feedback
          </Link>

          {isAuthenticated ? (
            <button
              onClick={() => {
                handleLogout();
                setMenuOpen(false);
              }}
            >
              Logout
            </button>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)}>
              Sign In
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
