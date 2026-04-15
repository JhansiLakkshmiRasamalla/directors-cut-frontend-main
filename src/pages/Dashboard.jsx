import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getProjects, createProject, deleteProject } from "../services/api";
import NewProjectModal from "../components/NewProjectModal";

const statusColors = {
  IDEA: { bg: "#FAEEDA", text: "#854F0B" },
  WRITING: { bg: "#EEEDFE", text: "#3C3489" },
  FILMING: { bg: "#E6F1FB", text: "#0C447C" },
  DONE: { bg: "#EAF3DE", text: "#27500A" },
};

const typeLabels = {
  WEB_SERIES: "Web Series", SHORT_FILM: "Short Film", FEATURE_FILM: "Feature Film",
};

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const res = await getProjects();
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (form) => {
    try {
      const res = await createProject(form);
      setProjects([res.data, ...projects]);
      setShowModal(false);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Delete this project?")) return;
    try {
      await deleteProject(id);
      setProjects(projects.filter((p) => p.id !== id));
    } catch (err) { console.error(err); }
  };

  const totalEp = projects.reduce((s, p) => s + (p.episodeCount || 0), 0);
  const totalAi = projects.reduce((s, p) => s + (p.summaryCount || 0), 0);

  return (
    <div style={st.page}>
      <div style={st.header}>
        <div>
          <h1 style={st.h1}>Welcome to Director's Cut</h1>
          <p style={st.sub}>
            {projects.length === 0 ? "Create your first project to get started"
              : `${projects.length} project${projects.length !== 1 ? "s" : ""}, ${totalEp} episodes`}
          </p>
        </div>
        <button style={st.primary} onClick={() => setShowModal(true)}>+ New project</button>
      </div>

      <div style={st.stats}>
        {[
          { label: "Total projects", val: projects.length },
          { label: "Episodes written", val: totalEp },
          { label: "AI summaries", val: totalAi },
        ].map((s) => (
          <div key={s.label} style={st.stat}>
            <span style={st.statL}>{s.label}</span>
            <span style={st.statV}>{s.val}</span>
          </div>
        ))}
      </div>

      <h2 style={st.section}>My projects</h2>

      {loading ? (
        <p style={{ color: "#888", textAlign: "center", padding: "40px" }}>Loading...</p>
      ) : projects.length === 0 ? (
        <div style={st.empty}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{ opacity: 0.4, marginBottom: 8 }}>
            <rect x="8" y="12" width="32" height="24" rx="4" stroke="#B4B2A9" strokeWidth="2" fill="none" />
            <path d="M18 24H30" stroke="#B4B2A9" strokeWidth="2" strokeLinecap="round" />
            <path d="M24 18V30" stroke="#B4B2A9" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <p style={st.emptyT}>No projects yet</p>
          <p style={st.emptyD}>Start by creating your first web series or short film. Write one-liners and let AI expand them.</p>
          <button style={st.primary} onClick={() => setShowModal(true)}>+ Create your first project</button>
        </div>
      ) : (
        <div style={st.grid}>
          {projects.map((p) => (
            <div key={p.id} style={st.card} onClick={() => navigate(`/projects/${p.id}`)}>
              <div style={st.cardTop}>
                <div>
                  <h3 style={st.cardTitle}>{p.title}</h3>
                  <p style={st.cardMeta}>{typeLabels[p.type] || p.type} &middot; {p.genre}</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{
                    ...st.badge,
                    background: statusColors[p.status]?.bg || "#F1EFE8",
                    color: statusColors[p.status]?.text || "#5F5E5A",
                  }}>{p.status}</span>
                  <span style={st.deleteBtn} onClick={(e) => handleDelete(e, p.id)}>&times;</span>
                </div>
              </div>
              {p.logline && <p style={st.logline}>{p.logline}</p>}
              <div style={st.cardFoot}>
                <span>{p.seasonCount || 0} seasons</span>
                <span>{p.episodeCount || 0} episodes</span>
                <span>{p.platform}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && <NewProjectModal onClose={() => setShowModal(false)} onSubmit={handleCreate} />}
    </div>
  );
}

const st = {
  page: { padding: "28px 36px", maxWidth: "1100px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" },
  h1: { fontSize: "22px", fontWeight: 700, margin: 0, letterSpacing: "-0.5px" },
  sub: { fontSize: "14px", color: "#888", margin: "4px 0 0" },
  primary: {
    background: "#534AB7", color: "#fff", border: "none", padding: "10px 20px",
    borderRadius: "10px", fontSize: "14px", fontWeight: 500, cursor: "pointer",
  },
  stats: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px", marginBottom: "32px" },
  stat: {
    background: "#FFF", border: "1px solid #E8E6E1", borderRadius: "12px",
    padding: "18px 20px", display: "flex", flexDirection: "column", gap: "6px",
  },
  statL: { fontSize: "11px", color: "#999", textTransform: "uppercase", letterSpacing: "0.8px", fontWeight: 500 },
  statV: { fontSize: "28px", fontWeight: 700, letterSpacing: "-1px" },
  section: { fontSize: "15px", fontWeight: 600, margin: "0 0 16px" },
  empty: {
    background: "#FFF", border: "2px dashed #D3D1C7", borderRadius: "16px",
    padding: "48px 32px", textAlign: "center", display: "flex",
    flexDirection: "column", alignItems: "center", gap: "8px",
  },
  emptyT: { fontSize: "16px", fontWeight: 600, color: "#444", margin: 0 },
  emptyD: { fontSize: "14px", color: "#888", margin: 0, maxWidth: "360px", lineHeight: 1.6 },
  grid: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "14px" },
  card: { background: "#FFF", border: "1px solid #E8E6E1", borderRadius: "14px", padding: "20px", cursor: "pointer" },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" },
  cardTitle: { fontSize: "15px", fontWeight: 600, margin: 0 },
  cardMeta: { fontSize: "12px", color: "#999", margin: "3px 0 0" },
  badge: { fontSize: "11px", fontWeight: 500, padding: "3px 10px", borderRadius: "6px" },
  deleteBtn: { fontSize: "18px", color: "#ccc", cursor: "pointer", lineHeight: 1 },
  logline: {
    fontSize: "13px", color: "#666", margin: "0 0 14px", lineHeight: 1.5,
    display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
  },
  cardFoot: { display: "flex", gap: "16px", fontSize: "12px", color: "#aaa" },
};
