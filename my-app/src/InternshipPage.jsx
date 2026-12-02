// import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";

// import api, { getApiError } from "./api";
// import Navbar from "./Navbar";
// import { getUser } from "./auth";

// const InternshipPage = () => {
//   const [jobs, setJobs] = useState([]);
//   const [query, setQuery] = useState("");
//   const [error, setError] = useState("");
//   const user = getUser();

//   useEffect(() => {
//     const loadJobs = async () => {
//       try {
//         const { data } = await api.get("/jobs/public");
//         setJobs(data);
//       } catch (requestError) {
//         setError(getApiError(requestError, "Unable to load internships."));
//       }
//     };

//     loadJobs();
//   }, []);

//   const filteredJobs = jobs.filter((job) => {
//     const search = query.toLowerCase();
//     return (
//       job.title.toLowerCase().includes(search) ||
//       job.company_name.toLowerCase().includes(search) ||
//       job.location.toLowerCase().includes(search)
//     );
//   });

//   return (
//     <>
//       <Navbar />
//       <div className="internship-page">
//         <h1>Explore internships</h1>
//         <input
//           type="text"
//           placeholder="Search by role, company, or location"
//           value={query}
//           onChange={(event) => setQuery(event.target.value)}
//         />

//         {error && <p className="resume-message error">{error}</p>}

//         <div className="internship-list">
//           {filteredJobs.map((job) => (
//             <div key={job.id} className="internship-card">
//               <h3>{job.title}</h3>
//               <p>{job.company_name}</p>
//               <p>{job.location || "Location not provided"}</p>
//               <p>{job.mode}</p>
//               <p>{job.stipend || "Stipend not provided"}</p>
//               <p>{job.description}</p>
//               <Link to={user?.role === "student" ? "/internship-list" : "/login"}>
//                 {user?.role === "student" ? "Apply from dashboard" : "Sign in to apply"}
//               </Link>
//             </div>
//           ))}
//           {!error && filteredJobs.length === 0 && <p>No internships found.</p>}
//         </div>
//       </div>
//     </>
//   );
// };

// export default InternshipPage;


import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getApiError } from "./api";
import Navbar from "./Navbar";
import { getUser } from "./auth";

const modeColor = (mode) => {
  if (mode === "remote") return { bg: "#0d3b2e", color: "#0dcaf0" };
  if (mode === "hybrid") return { bg: "#2e2a0d", color: "#f0c040" };
  return { bg: "#1a1a3e", color: "#a78bfa" };
};

const InternshipPage = () => {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const user = getUser();
  const navigate = useNavigate();

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const { data } = await api.get("/jobs/public");
        setJobs(data);
      } catch (requestError) {
        setError(getApiError(requestError, "Unable to load internships."));
      } finally {
        setLoading(false);
      }
    };
    loadJobs();
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const search = query.toLowerCase();
    const matchSearch =
      job.title.toLowerCase().includes(search) ||
      job.company_name.toLowerCase().includes(search) ||
      (job.location || "").toLowerCase().includes(search);
    const matchMode = filterMode === "all" || job.mode === filterMode;
    return matchSearch && matchMode;
  });

  return (
    <>
      <Navbar />
      <div className="internship-page">

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <h1 style={{ fontSize: "36px", fontWeight: 700, color: "#0dcaf0", marginBottom: "8px" }}>
            Explore Internships
          </h1>
          <p style={{ color: "#8899aa", fontSize: "15px" }}>
            {jobs.length} internships available — find the right one for you
          </p>
        </div>

        {/* Search + Filter Bar */}
        <div style={{
          display: "flex", gap: "12px", flexWrap: "wrap",
          maxWidth: "820px", margin: "0 auto 36px"
        }}>
          <div style={{ flex: 1, minWidth: "220px", position: "relative" }}>
            <span style={{
              position: "absolute", left: "14px", top: "50%",
              transform: "translateY(-50%)", fontSize: "16px", color: "#8899aa"
            }}>🔍</span>
            <input
              type="text"
              placeholder="Search by role, company, or location..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: "100%", padding: "12px 14px 12px 40px",
                borderRadius: "10px", border: "1px solid #2c3e50",
                background: "#111827", color: "#fff", fontSize: "14px",
                outline: "none", boxSizing: "border-box"
              }}
            />
          </div>
          <select
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value)}
            style={{
              padding: "12px 16px", borderRadius: "10px",
              border: "1px solid #2c3e50", background: "#111827",
              color: "#fff", fontSize: "14px", cursor: "pointer", outline: "none"
            }}
          >
            <option value="all">All Modes</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">On-site</option>
          </select>
        </div>

        {error && (
          <p style={{ textAlign: "center", color: "#ff4d4d", marginBottom: "20px" }}>{error}</p>
        )}

        {loading && (
          <p style={{ textAlign: "center", color: "#8899aa" }}>Loading internships...</p>
        )}

        {/* Cards Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "22px", maxWidth: "1100px", margin: "0 auto"
        }}>
          {filteredJobs.map((job) => {
            const mc = modeColor(job.mode);
            const initials = (job.company_name || "?").slice(0, 2).toUpperCase();
            return (
              <div key={job.id} className="internship-card" style={{
                background: "rgba(255,255,255,0.04)",
                borderRadius: "14px",
                padding: "22px",
                border: "1px solid rgba(255,255,255,0.08)",
                display: "flex", flexDirection: "column", gap: "14px",
                transition: "all 0.25s ease"
              }}>

                {/* Top row: avatar + company + mode badge */}
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{
                    width: "44px", height: "44px", borderRadius: "10px",
                    background: "#0dcaf020", border: "1px solid #0dcaf040",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 700, fontSize: "15px", color: "#0dcaf0", flexShrink: 0
                  }}>{initials}</div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, color: "#fff", fontSize: "15px", margin: 0 }}>
                      {job.company_name}
                    </p>
                    <p style={{ color: "#8899aa", fontSize: "12px", margin: "2px 0 0" }}>
                      📍 {job.location || "Location not specified"}
                    </p>
                  </div>
                  <span style={{
                    fontSize: "11px", fontWeight: 600, padding: "3px 10px",
                    borderRadius: "20px", background: mc.bg, color: mc.color,
                    textTransform: "capitalize", border: `1px solid ${mc.color}40`
                  }}>{job.mode}</span>
                </div>

                {/* Job Title */}
                <h3 style={{ color: "#e2e8f0", fontSize: "17px", fontWeight: 700, margin: 0 }}>
                  {job.title}
                </h3>

                {/* Info Row */}
                <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "13px", color: "#8899aa" }}>
                    💰 <span style={{ color: "#e2e8f0" }}>{job.stipend || "Stipend N/A"}</span>
                  </span>
                  {job.openings && (
                    <span style={{ fontSize: "13px", color: "#8899aa" }}>
                      👥 <span style={{ color: "#e2e8f0" }}>{job.openings} openings</span>
                    </span>
                  )}
                  {job.deadline && (
                    <span style={{ fontSize: "13px", color: "#8899aa" }}>
                      📅 <span style={{ color: "#e2e8f0" }}>
                        {new Date(job.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </span>
                    </span>
                  )}
                </div>

                {/* Description */}
                <p style={{
                  fontSize: "13px", color: "#8899aa", margin: 0,
                  lineHeight: "1.6",
                  display: "-webkit-box", WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical", overflow: "hidden"
                }}>
                  {job.description}
                </p>

                {/* Apply Button */}
                <button
                  onClick={() => navigate(user?.role === "student" ? "/internship-list" : "/login")}
                  style={{
                    marginTop: "auto", padding: "10px 0", borderRadius: "8px",
                    border: "none", background: "#0dcaf0", color: "#06213a",
                    fontWeight: 700, fontSize: "14px", cursor: "pointer",
                    transition: "background 0.2s", width: "100%"
                  }}
                  onMouseOver={(e) => e.target.style.background = "#0bb5d4"}
                  onMouseOut={(e) => e.target.style.background = "#0dcaf0"}
                >
                  {user?.role === "student" ? "⚡ Apply Now" : "🔑 Sign in to Apply"}
                </button>

              </div>
            );
          })}

          {!loading && !error && filteredJobs.length === 0 && (
            <div style={{
              gridColumn: "1/-1", textAlign: "center",
              padding: "60px 20px", color: "#8899aa"
            }}>
              <p style={{ fontSize: "40px", marginBottom: "12px" }}>🔍</p>
              <p style={{ fontSize: "16px" }}>No internships found for "{query}"</p>
              <p style={{ fontSize: "13px", marginTop: "6px" }}>Try different keywords or clear the filter</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default InternshipPage;
