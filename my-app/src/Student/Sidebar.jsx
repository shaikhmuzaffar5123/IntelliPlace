
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { clearAuthSession } from "../auth";

const Sidebar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    clearAuthSession();
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <button
        className="mobile-menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      {menuOpen && (
        <div className="sidebar-overlay" onClick={closeMenu}></div>
      )}

      <aside className={`dashboard-sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <h2>Student Panel</h2>

        <NavLink to="/student-dashboard" onClick={closeMenu}>Dashboard</NavLink>
        <NavLink to="/profile" onClick={closeMenu}>Profile</NavLink>
        <NavLink to="/internship-list" onClick={closeMenu}>Available Internships</NavLink>
        <NavLink to="/application-status" onClick={closeMenu}>Applications</NavLink>
        <NavLink to="/messages" onClick={closeMenu}>Messages</NavLink>
        <NavLink to="/resume-upload" onClick={closeMenu}>Resume Upload</NavLink>

        <button className="btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>
    </>
  );
};

export default Sidebar;
