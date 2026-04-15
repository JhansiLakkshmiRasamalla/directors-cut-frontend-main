import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProjects, getCharacters, createCharacter, deleteCharacter, analyzeCharacterArc } from "../services/api";
import NewCharacterModal from "../components/NewCharacterModal";

const roleColors = {
  PROTAGONIST: { bg: "#EEEDFE", text: "#3C3489" },
  ANTAGONIST: { bg: "#FCEBEB", text: "#791F1F" },
  SUPPORTING: { bg: "#E1F5EE", text: "#085041" },
  MINOR: { bg: "#F1EFE8", text: "#5F5E5A" },
};

export default function Characters() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(projectId || "");
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [analyzingId, setAnalyzingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    getProjects().then((r) => {
      setProjects(r.data);
      if (!selectedProject && r.data.length > 0) setSelectedProject(String(r.data[0].id));
    });
  }, []);

  useEffect(() => {
    if (selectedProject) fetchChars();
  }, [selectedProject]);

  const fetchChars = async () => {
    setLoading(true);
    try {
      const res = await getCharacters(selectedProject);
      setCharacters(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleCreate = async (form) => {
    try {
      const res = await createCharacter(selectedProject, form);
      setCharacters([...characters, res.data]);
      setShowModal(false);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this character?")) return;
    try {
      await deleteCharacter(id);
      setCharacters(characters.filter((c) => c.id !== id));
    } catch (err) { console.error(err); }
  };

  const handleAnalyze = async (id) => {
    setAnalyzingId(id);
    try {
      const res = await analyzeCharacterArc(id);
      setCharacters(characters.map((c) => (c.id === id ? res.data : c)));
      setExpandedId(id);
    } catch (err) { console.error(err); }
    finally { setAnalyzingId(null); }
  };

  const currentProject = projects.find((p) => String(p.id) === String(selectedProject));

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.h1}>Characters</h1>
          <p style={s.sub}>Manage characters across your projects</p>
        </div>
        <button style={s.primary} onClick={() => setShowModal(true)} disabled={!selectedProject}>
          + Add character
        </button>
      </div>

      {/* Project selector */}
      <div style={s.selectorRow}>
        <label style={s.sLabel}>Project:</label>
        <select value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)} style={s.sSelect}>
          <option value="">Select a project</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.title}</option>
          ))}
        </select>
        {currentProject && (
          <span style={s.viewProject} onClick={() => navigate(`/projects/${selectedProject}`)}>
            View project &rarr;
          </span>
        )}
      </div>

      {/* Characters grid */}
      {loading ? (
        <p style={{ color: "#888", textAlign: "center", padding: "40px" }}>Loading...</p>
      ) : !selectedProject ? (
        <div style={s.empty}>
          <p style={s.emptyT}>Select a project</p>
          <p style={s.emptyD}>Choose a project above to manage its characters.</p>
        </div>
      ) : characters.length === 0 ? (
        <div style={s.empty}>
          <p style={s.emptyT}>No characters yet</p>
          <p style={s.emptyD}>Add characters to track their arcs across episodes.</p>
          <button style={s.primary} onClick={() => setShowModal(true)}>+ Add first character</button>
        </div>
      ) : (
        <div style={s.grid}>
          {characters.map((c) => (
            <div key={c.id} style={s.card}>
              <div style={s.cardTop}>
                <div style={s.avatar}>
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={s.charName}>{c.name}</h3>
                  <span style={{
                    ...s.roleBadge,
                    background: roleColors[c.role]?.bg || "#F1EFE8",
                    color: roleColors[c.role]?.text || "#5F5E5A",
                  }}>{c.role}</span>
                </div>
                <span style={s.delBtn} onClick={() => handleDelete(c.id)}>&times;</span>
              </div>

              {c.backstory && (
                <div style={s.backstoryBox}>
                  <p style={s.bsLabel}>Backstory</p>
                  <p style={s.bsText}>{c.backstory}</p>
                </div>
              )}

              {c.aiArcAnalysis && expandedId === c.id ? (
                <div style={s.arcBox}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <p style={s.arcLabel}>AI arc analysis</p>
                    <span style={{ fontSize: "14px", color: "#999", cursor: "pointer" }}
                      onClick={() => setExpandedId(null)}>&times;</span>
                  </div>
                  <p style={s.arcText}>{c.aiArcAnalysis}</p>
                </div>
              ) : (
                <div style={s.actionRow}>
                  {c.aiArcAnalysis && (
                    <button style={s.viewArc} onClick={() => setExpandedId(c.id)}>View arc analysis</button>
                  )}
                  <button style={s.analyzeBtn} onClick={() => handleAnalyze(c.id)} disabled={analyzingId === c.id}>
                    {analyzingId === c.id ? "Analyzing..." : c.aiArcAnalysis ? "Re-analyze" : "Analyze arc"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && <NewCharacterModal onClose={() => setShowModal(false)} onSubmit={handleCreate} />}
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
  selectorRow: {
    display: "flex", alignItems: "center", gap: "12px",
    background: "#FFF", border: "1px solid #E8E6E1", borderRadius: "12px",
    padding: "12px 20px", marginBottom: "24px",
  },
  sLabel: { fontSize: "13px", color: "#666", fontWeight: 500 },
  sSelect: {
    padding: "8px 12px", border: "1px solid #E8E6E1", borderRadius: "8px",
    fontSize: "14px", background: "#FAF9F7", outline: "none", minWidth: "200px",
  },
  viewProject: { fontSize: "13px", color: "#534AB7", cursor: "pointer", marginLeft: "auto" },
  empty: {
    background: "#FFF", border: "2px dashed #D3D1C7", borderRadius: "16px",
    padding: "48px 32px", textAlign: "center", display: "flex",
    flexDirection: "column", alignItems: "center", gap: "8px",
  },
  emptyT: { fontSize: "16px", fontWeight: 600, color: "#444", margin: 0 },
  emptyD: { fontSize: "14px", color: "#888", margin: 0, lineHeight: 1.5 },
  grid: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "14px" },
  card: { background: "#FFF", border: "1px solid #E8E6E1", borderRadius: "14px", padding: "20px" },
  cardTop: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" },
  avatar: {
    width: "40px", height: "40px", borderRadius: "50%",
    background: "linear-gradient(135deg, #534AB7, #7F77DD)",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#fff", fontSize: "16px", fontWeight: 600, flexShrink: 0,
  },
  charName: { fontSize: "15px", fontWeight: 600, margin: "0 0 4px" },
  roleBadge: { fontSize: "11px", fontWeight: 500, padding: "2px 8px", borderRadius: "6px" },
  delBtn: { fontSize: "18px", color: "#ccc", cursor: "pointer", lineHeight: 1, alignSelf: "flex-start" },
  backstoryBox: { background: "#FAF9F7", borderRadius: "8px", padding: "10px 14px", marginBottom: "10px" },
  bsLabel: { fontSize: "10px", color: "#999", textTransform: "uppercase", letterSpacing: "0.8px", margin: "0 0 4px", fontWeight: 500 },
  bsText: { fontSize: "13px", color: "#555", margin: 0, lineHeight: 1.5 },
  arcBox: { background: "#EEEDFE", borderRadius: "8px", padding: "10px 14px" },
  arcLabel: { fontSize: "10px", color: "#534AB7", textTransform: "uppercase", letterSpacing: "0.8px", margin: "0 0 4px", fontWeight: 500 },
  arcText: { fontSize: "13px", color: "#3C3489", margin: 0, lineHeight: 1.6, whiteSpace: "pre-wrap" },
  actionRow: { display: "flex", gap: "8px" },
  viewArc: {
    background: "#EEEDFE", color: "#534AB7", border: "none",
    padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer",
  },
  analyzeBtn: {
    background: "transparent", border: "1px solid #534AB7", color: "#534AB7",
    padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", fontWeight: 500,
  },
};
