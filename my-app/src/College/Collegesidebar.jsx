import { NavLink, useNavigate } from "react-router-dom";
import { clearAuthSession } from "../auth";

const CollegeSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuthSession();
    navigate("/login");
  };

  return (
    <aside className="dashboard-sidebar">
      <h2>Admin Panel</h2>
      <NavLink to="/admin-dashboard">Dashboard</NavLink>
      <NavLink to="/company-approval">Company Approval</NavLink>
      <NavLink to="/student-management">Student Management</NavLink>
      <NavLink to="/report-analysis">Report Analysis</NavLink>
      <button className="btn-logout" onClick={handleLogout}>
        Logout
      </button>
    </aside>
  );
};

export default CollegeSidebar;
