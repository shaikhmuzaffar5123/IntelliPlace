
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { clearAuthSession } from "../auth";

const CompanySidebar = () => {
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
        <h2>Company Panel</h2>

        <NavLink to="/company-dashboard" onClick={closeMenu}>Dashboard</NavLink>
        <NavLink to="/company/post-internship" onClick={closeMenu}>Post Internship</NavLink>
        <NavLink to="/company/student-resumes" onClick={closeMenu}>Student Resumes</NavLink>
        <NavLink to="/company/shortlist" onClick={closeMenu}>Shortlist Students</NavLink>
        <NavLink to="/company/feedback" onClick={closeMenu}>Feedback Status</NavLink>
        <NavLink to="/company/chat" onClick={closeMenu}>Messages</NavLink>

        <button className="btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>
    </>
  );
};

export default CompanySidebar;
