import { useEffect, useState } from "react";
import api, { getApiError } from "../api";
import CollegeSidebar from "./Collegesidebar";

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const { data } = await api.get("/users?role=student");
        setStudents(data);
        setFiltered(data);
      } catch (requestError) {
        setError(getApiError(requestError, "Unable to load students."));
      } finally {
        setLoading(false);
      }
    };
    loadStudents();
  }, []);

  useEffect(() => {
    const q = query.toLowerCase();
    setFiltered(
      students.filter(
        (s) =>
          s.full_name?.toLowerCase().includes(q) ||
          s.email?.toLowerCase().includes(q) ||
          s.profile?.college?.toLowerCase().includes(q)
      )
    );
  }, [query, students]);

  return (
    <div className="dashboard-container">
      <CollegeSidebar />
      <main className="dashboard-content">

        <div className="welcome-card">
          <h1>Student Management </h1>
          <p>Review and manage all registered students on the platform.</p>
        </div>

        {error && (
          <p style={{
            color: "#ff4d4d", background: "#2e0e0e",
            padding: "10px 14px", borderRadius: "8px", marginBottom: "20px"
          }}>
            {error}
          </p>
        )}

        {/* Search + Count */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "24px", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
            <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontSize: "15px" }}>🔍</span>
            <input
              type="text"
              placeholder="Search by name, email or college..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: "100%", padding: "11px 14px 11px 40px",
                borderRadius: "10px", border: "1px solid #2c3e50",
                background: "#111827", color: "#fff", fontSize: "14px",
                outline: "none", boxSizing: "border-box"
              }}
            />
          </div>
          <div style={{
            padding: "8px 16px", background: "#0dcaf015",
            border: "1px solid #0dcaf040", borderRadius: "10px",
            color: "#0dcaf0", fontWeight: 600, fontSize: "14px", whiteSpace: "nowrap"
          }}>
            {filtered.length} Students
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <p style={{ color: "#8899aa", textAlign: "center", padding: "40px" }}>Loading students...</p>
        ) : (
          <div style={{ background: "#111827", borderRadius: "14px", border: "1px solid #1e2a3a", overflow: "hidden" }}>

            {/* Header */}
            <div style={{
              display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1fr",
              padding: "12px 20px", background: "#0dcaf015",
              borderBottom: "1px solid #1e2a3a",
              fontSize: "11px", fontWeight: 700, color: "#0dcaf0",
              textTransform: "uppercase", letterSpacing: "0.5px"
            }}>
              <span>Student</span>
              <span>Email</span>
              <span>College</span>
              <span>Skills</span>
            </div>

            {filtered.length === 0 && (
              <div style={{ textAlign: "center", padding: "40px", color: "#8899aa" }}>
                <p style={{ fontSize: "28px", marginBottom: "8px" }}>🎓</p>
                <p>No students found</p>
              </div>
            )}

            {filtered.map((student, i) => {
              return (
                <div key={student.id} style={{
                  display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1fr",
                  padding: "14px 20px", alignItems: "center",
                  borderBottom: i < filtered.length - 1 ? "1px solid #1a2030" : "none",
                  background: "transparent",
                  borderLeft: `3px solid  "transparent"`,
                  transition: "all 0.15s",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{
                      width: "36px", height: "36px", borderRadius: "50%", flexShrink: 0,
                      background: "#1e3a4a",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "#0dcaf0", fontWeight: 700, fontSize: "14px"
                    }}>
                      {student.full_name?.charAt(0)?.toUpperCase()}
                    </div>
                    <span style={{ color: "#fff", fontWeight: 600, fontSize: "14px" }}>
                      {student.full_name}
                    </span>
                  </div>
                  <span style={{ color: "#8899aa", fontSize: "13px" }}>{student.email}</span>
                  <span style={{ color: "#e2e8f0", fontSize: "13px" }}>
                    {student.profile?.college || <span style={{ color: "#555", fontStyle: "italic" }}>Not set</span>}
                  </span>
                  <span style={{ color: "#8899aa", fontSize: "12px" }}>
                    {student.profile?.skills
                      ? student.profile.skills.slice(0, 20) + (student.profile.skills.length > 20 ? "..." : "")
                      : <span style={{ color: "#555", fontStyle: "italic" }}>—</span>}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentManagement;
