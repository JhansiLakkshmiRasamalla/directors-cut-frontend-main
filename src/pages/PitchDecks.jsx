import { useState, useEffect } from "react";
import { getProjects, generatePitch } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function PitchDecks() {
  const [projects, setProjects] = useState([]);
  const [pitches, setPitches] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    getProjects().then((r) => setProjects(r.data)).catch(console.error);
  }, []);

  const handleGenerate = async (projectId) => {
    setLoadingId(projectId);
    try {
      const res = await generatePitch(projectId);
      setPitches({ ...pitches, [projectId]: res.data.pitch });
      setExpandedId(projectId);
    } catch (err) {
      console.error(err);
      alert("Failed to generate pitch. Make sure you have episodes added and Claude API key is set.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    alert("Pitch copied to clipboard!");
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.h1}>Pitch Decks</h1>
          <p style={s.sub}>Generate AI-powered pitch documents for your projects</p>
        </div>
      </div>

      {projects.length === 0 ? (
        <div style={s.empty}>
          <p style={s.emptyT}>No projects yet</p>
          <p style={s.emptyD}>Create a project first, add episodes, then generate a pitch.</p>
          <button style={s.primary} onClick={() => navigate("/dashboard")}>Go to Dashboard</button>
        </div>
      ) : (
        <div style={s.list}>
          {projects.map((p) => (
            <div key={p.id} style={s.card}>
              <div style={s.cardTop}>
                <div>
                  <h3 style={s.cardTitle}>{p.title}</h3>
                  <p style={s.cardMeta}>
                    {p.type} &middot; {p.genre} &middot; {p.platform}
                    &middot; {p.episodeCount || 0} episodes
                  </p>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button style={s.viewBtn} onClick={() => navigate(`/projects/${p.id}`)}>
                    View project
                  </button>
                  <button
                    style={s.genBtn}
                    onClick={() => handleGenerate(p.id)}
                    disabled={loadingId === p.id}
                  >
                    {loadingId === p.id ? "Generating..." : pitches[p.id] ? "Regenerate pitch" : "Generate pitch"}
                  </button>
                </div>
              </div>

              {p.logline && <p style={s.logline}>{p.logline}</p>}

              {pitches[p.id] && expandedId === p.id && (
                <div style={s.pitchBox}>
                  <div style={s.pitchHeader}>
                    <p style={s.pitchLabel}>Generated pitch</p>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button style={s.copyBtn} onClick={() => handleCopy(pitches[p.id])}>Copy</button>
                      <span style={s.closeX} onClick={() => setExpandedId(null)}>&times;</span>
                    </div>
                  </div>
                  <pre style={s.pitchText}>{pitches[p.id]}</pre>
                </div>
              )}

              {pitches[p.id] && expandedId !== p.id && (
                <button style={s.showBtn} onClick={() => setExpandedId(p.id)}>
                  Show generated pitch
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const s = {
  page: { padding: "28px 36px", maxWidth: "1100px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" },
  h1: { fontSize: "22px", fontWeight: 700, margin: 0, letterSpacing: "-0.5px" },
  sub: { fontSize: "14px", color: "#888", margin: "4px 0 0" },
  primary: {
    background: "#534AB7", color: "#fff", border: "none", padding: "10px 20px",
    borderRadius: "10px", fontSize: "14px", fontWeight: 500, cursor: "pointer",
  },
  empty: {
    background: "#FFF", border: "2px dashed #D3D1C7", borderRadius: "16px",
    padding: "48px 32px", textAlign: "center", display: "flex",
    flexDirection: "column", alignItems: "center", gap: "8px",
  },
  emptyT: { fontSize: "16px", fontWeight: 600, color: "#444", margin: 0 },
  emptyD: { fontSize: "14px", color: "#888", margin: 0, lineHeight: 1.5 },
  list: { display: "flex", flexDirection: "column", gap: "16px" },
  card: { background: "#FFF", border: "1px solid #E8E6E1", borderRadius: "14px", padding: "20px" },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" },
  cardTitle: { fontSize: "16px", fontWeight: 600, margin: 0 },
  cardMeta: { fontSize: "12px", color: "#999", margin: "4px 0 0" },
  logline: { fontSize: "13px", color: "#666", margin: "0 0 12px", lineHeight: 1.5 },
  viewBtn: {
    background: "transparent", border: "1px solid #D3D1C7", padding: "7px 14px",
    borderRadius: "8px", fontSize: "12px", color: "#666", cursor: "pointer",
  },
  genBtn: {
    background: "#534AB7", color: "#fff", border: "none", padding: "7px 14px",
    borderRadius: "8px", fontSize: "12px", fontWeight: 500, cursor: "pointer",
  },
  pitchBox: {
    background: "#E1F5EE", borderRadius: "12px", padding: "16px 20px", marginTop: "12px",
  },
  pitchHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" },
  pitchLabel: {
    fontSize: "11px", color: "#0F6E56", textTransform: "uppercase",
    letterSpacing: "0.5px", margin: 0, fontWeight: 500,
  },
  pitchText: {
    fontSize: "13px", color: "#04342C", margin: 0, lineHeight: 1.7,
    whiteSpace: "pre-wrap", fontFamily: "inherit",
  },
  copyBtn: {
    background: "transparent", border: "1px solid #0F6E56", color: "#0F6E56",
    padding: "4px 10px", borderRadius: "6px", fontSize: "11px", cursor: "pointer",
  },
  closeX: { fontSize: "18px", color: "#999", cursor: "pointer" },
  showBtn: {
    background: "#E1F5EE", color: "#0F6E56", border: "none",
    padding: "8px 14px", borderRadius: "8px", fontSize: "12px",
    cursor: "pointer", marginTop: "8px", fontWeight: 500,
  },
};
