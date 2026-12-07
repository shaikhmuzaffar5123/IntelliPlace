
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { clearAuthSession } from "../auth";

const CollegeSidebar = () => {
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
        <h2>Admin Panel</h2>

        <NavLink to="/admin-dashboard" onClick={closeMenu}>Dashboard</NavLink>
        <NavLink to="/company-approval" onClick={closeMenu}>Company Approval</NavLink>
        <NavLink to="/student-management" onClick={closeMenu}>Student Management</NavLink>
        <NavLink to="/report-analysis" onClick={closeMenu}>Report Analysis</NavLink>

        <button className="btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>
    </>
  );
};

export default CollegeSidebar;
