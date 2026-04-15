import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getProject, getSeasons, createSeason,
  getEpisodes, createEpisode, generateSummary, deleteEpisode,
  generateArc, generatePitch, updateEpisodeStatus,
} from "../services/api";
import NewEpisodeModal from "../components/NewEpisodeModal";

const statusColors = {
  IDEA: { bg: "#F1EFE8", text: "#5F5E5A" },
  WRITING: { bg: "#FAEEDA", text: "#854F0B" },
  SCRIPTED: { bg: "#EEEDFE", text: "#3C3489" },
  FILMING: { bg: "#E6F1FB", text: "#0C447C" },
  DONE: { bg: "#EAF3DE", text: "#27500A" },
};

const allStatuses = ["IDEA", "WRITING", "SCRIPTED", "FILMING", "DONE"];

export default function ProjectView() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [activeSeason, setActiveSeason] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [showEpModal, setShowEpModal] = useState(false);
  const [loadingId, setLoadingId] = useState(null);
  const [arcLoading, setArcLoading] = useState(false);
  const [pitchLoading, setPitchLoading] = useState(false);
  const [pitchText, setPitchText] = useState(null);
  const [arcText, setArcText] = useState(null);

  useEffect(() => { loadProject(); }, [projectId]);
  useEffect(() => { if (activeSeason) loadEpisodes(activeSeason.id); }, [activeSeason]);

  const loadProject = async () => {
    try {
      const p = await getProject(projectId);
      setProject(p.data);
      const s = await getSeasons(projectId);
      setSeasons(s.data);
      if (s.data.length > 0) setActiveSeason(s.data[0]);
    } catch (err) { console.error(err); }
  };

  const loadEpisodes = async (seasonId) => {
    try {
      const res = await getEpisodes(seasonId);
      setEpisodes(res.data);
    } catch (err) { console.error(err); }
  };

  const handleAddSeason = async () => {
    try {
      const res = await createSeason(projectId, { seasonNumber: seasons.length + 1, theme: "" });
      setSeasons([...seasons, res.data]);
      setActiveSeason(res.data);
    } catch (err) { console.error(err); }
  };

  const handleAddEpisode = async (form) => {
    if (!activeSeason) return;
    try {
      const res = await createEpisode(activeSeason.id, form);
      setEpisodes([...episodes, res.data]);
      setShowEpModal(false);
    } catch (err) { console.error(err); }
  };

  const handleGenerate = async (epId) => {
    setLoadingId(epId);
    try {
      const res = await generateSummary(epId);
      setEpisodes(episodes.map((e) => (e.id === epId ? res.data : e)));
    } catch (err) { console.error(err); }
    finally { setLoadingId(null); }
  };

  const handleStatusChange = async (epId, status) => {
    try {
      const res = await updateEpisodeStatus(epId, status);
      setEpisodes(episodes.map((e) => (e.id === epId ? res.data : e)));
    } catch (err) { console.error(err); }
  };

  const handleDeleteEp = async (epId) => {
    if (!window.confirm("Delete this episode?")) return;
    try {
      await deleteEpisode(epId);
      setEpisodes(episodes.filter((e) => e.id !== epId));
    } catch (err) { console.error(err); }
  };

  const handleArc = async () => {
    if (!activeSeason) return;
    setArcLoading(true);
    try {
      const res = await generateArc(activeSeason.id);
      setArcText(res.data.arcAnalysis);
    } catch (err) { console.error(err); }
    finally { setArcLoading(false); }
  };

  const handlePitch = async () => {
    setPitchLoading(true);
    try {
      const res = await generatePitch(projectId);
      setPitchText(res.data.pitch);
    } catch (err) { console.error(err); }
    finally { setPitchLoading(false); }
  };

  if (!project) return <p style={{ padding: 40, color: "#888" }}>Loading...</p>;

  return (
    <div style={s.page}>
      {/* Top bar */}
      <div style={s.topBar}>
        <div style={s.bread}>
          <span style={s.link} onClick={() => navigate("/dashboard")}>Projects</span>
          <span style={s.sep}>/</span>
          <span style={s.current}>{project.title}</span>
          <span style={s.genreBadge}>{project.genre}</span>
          <span style={s.typeBadge}>{project.platform}</span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button style={s.outline} onClick={() => navigate(`/projects/${projectId}/characters`)}>Characters</button>
          <button style={s.outline} onClick={handleArc} disabled={arcLoading}>
            {arcLoading ? "Analyzing..." : "Analyze arc"}
          </button>
          <button style={s.outline} onClick={handlePitch} disabled={pitchLoading}>
            {pitchLoading ? "Generating..." : "Generate pitch"}
          </button>
        </div>
      </div>

      {/* Arc analysis */}
      {arcText && (
        <div style={s.arcBox}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <p style={s.arcLabel}>Season arc analysis (AI)</p>
            <span style={s.closeX} onClick={() => setArcText(null)}>&times;</span>
          </div>
          <pre style={s.arcPre}>{arcText}</pre>
        </div>
      )}

      {/* Pitch */}
      {pitchText && (
        <div style={s.pitchBox}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <p style={s.pitchLabel}>Generated pitch (AI)</p>
            <span style={s.closeX} onClick={() => setPitchText(null)}>&times;</span>
          </div>
          <pre style={s.pitchPre}>{pitchText}</pre>
        </div>
      )}

      {/* Season tabs */}
      <div style={s.tabs}>
        {seasons.map((sn) => (
          <div key={sn.id} onClick={() => setActiveSeason(sn)}
            style={{ ...s.tab, ...(activeSeason?.id === sn.id ? s.tabActive : {}) }}>
            Season {sn.seasonNumber}
          </div>
        ))}
        <div style={s.tabAdd} onClick={handleAddSeason}>+ Add season</div>
      </div>

      {/* Season header */}
      {activeSeason && (
        <div style={s.seasonHead}>
          <p style={s.seasonInfo}>
            Season {activeSeason.seasonNumber}
            {activeSeason.theme ? ` \u2014 "${activeSeason.theme}"` : ""}
            {" \u00B7 "}{episodes.length} episodes
          </p>
          <button style={s.primary} onClick={() => setShowEpModal(true)}>+ Add episode</button>
        </div>
      )}

      {/* Empty states */}
      {seasons.length === 0 && (
        <div style={s.empty}>
          <p style={s.emptyT}>No seasons yet</p>
          <p style={s.emptyD}>Add a season to start building your episodes.</p>
          <button style={s.primary} onClick={handleAddSeason}>+ Add first season</button>
        </div>
      )}

      {activeSeason && episodes.length === 0 && seasons.length > 0 && (
        <div style={s.empty}>
          <p style={s.emptyT}>No episodes in this season</p>
          <p style={s.emptyD}>Write your first one-liner and let AI expand it.</p>
          <button style={s.primary} onClick={() => setShowEpModal(true)}>+ Add first episode</button>
        </div>
      )}

      {/* Episodes */}
      <div style={s.epList}>
        {episodes.map((ep) => (
          <div key={ep.id} style={s.epCard}>
            <div style={s.epTop}>
              <div style={s.epLeft}>
                <span style={s.epNum}>EP {String(ep.episodeNumber).padStart(2, "0")}</span>
                <span style={s.epTitle}>{ep.title || "Untitled"}</span>
              </div>
              <div style={s.epRight}>
                {ep.durationTarget && <span style={s.dur}>{ep.durationTarget}</span>}
                <select value={ep.status} onChange={(e) => handleStatusChange(ep.id, e.target.value)}
                  style={{
                    ...s.statusSelect,
                    background: statusColors[ep.status]?.bg || "#F1EFE8",
                    color: statusColors[ep.status]?.text || "#5F5E5A",
                  }}>
                  {allStatuses.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
                <span style={s.delEp} onClick={() => handleDeleteEp(ep.id)}>&times;</span>
              </div>
            </div>

            <div style={s.olBox}>
              <p style={s.boxLabel}>One-liner</p>
              <p style={s.boxText}>{ep.oneLiner}</p>
            </div>

            {ep.aiSummary ? (
              <div style={s.aiBox}>
                <p style={s.aiLabel}>AI summary</p>
                <p style={s.aiText}>{ep.aiSummary}</p>
              </div>
            ) : (
              <div style={s.genBox}>
                <button style={s.genBtn} onClick={() => handleGenerate(ep.id)} disabled={loadingId === ep.id}>
                  {loadingId === ep.id ? "Generating..." : "Generate AI summary"}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {showEpModal && (
        <NewEpisodeModal onClose={() => setShowEpModal(false)} onSubmit={handleAddEpisode}
          nextNumber={episodes.length + 1} />
      )}
    </div>
  );
}

const s = {
  page: { padding: "28px 36px", maxWidth: "1100px" },
  topBar: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    background: "#FFF", border: "1px solid #E8E6E1", borderRadius: "12px",
    padding: "14px 20px", marginBottom: "20px",
  },
  bread: { display: "flex", alignItems: "center", gap: "8px" },
  link: { fontSize: "13px", color: "#999", cursor: "pointer" },
  sep: { fontSize: "13px", color: "#ddd" },
  current: { fontSize: "15px", fontWeight: 600 },
  genreBadge: { background: "#E1F5EE", color: "#085041", fontSize: "11px", padding: "2px 8px", borderRadius: "6px" },
  typeBadge: { background: "#E6F1FB", color: "#0C447C", fontSize: "11px", padding: "2px 8px", borderRadius: "6px" },
  outline: {
    background: "transparent", border: "1px solid #D3D1C7", padding: "7px 14px",
    borderRadius: "8px", fontSize: "13px", color: "#666", cursor: "pointer",
  },
  primary: {
    background: "#534AB7", color: "#fff", border: "none", padding: "8px 16px",
    borderRadius: "8px", fontSize: "13px", fontWeight: 500, cursor: "pointer",
  },
  arcBox: { background: "#EEEDFE", borderRadius: "12px", padding: "16px 20px", marginBottom: "16px" },
  arcLabel: { fontSize: "11px", color: "#534AB7", textTransform: "uppercase", letterSpacing: "0.5px", margin: "0 0 8px", fontWeight: 500 },
  arcPre: { fontSize: "13px", color: "#3C3489", margin: 0, lineHeight: 1.7, whiteSpace: "pre-wrap", fontFamily: "inherit" },
  pitchBox: { background: "#E1F5EE", borderRadius: "12px", padding: "16px 20px", marginBottom: "16px" },
  pitchLabel: { fontSize: "11px", color: "#0F6E56", textTransform: "uppercase", letterSpacing: "0.5px", margin: "0 0 8px", fontWeight: 500 },
  pitchPre: { fontSize: "13px", color: "#04342C", margin: 0, lineHeight: 1.7, whiteSpace: "pre-wrap", fontFamily: "inherit" },
  closeX: { fontSize: "18px", color: "#999", cursor: "pointer" },
  tabs: { display: "flex", borderBottom: "1px solid #E8E6E1", marginBottom: "16px" },
  tab: { padding: "10px 18px", fontSize: "13px", color: "#888", cursor: "pointer", borderBottom: "2px solid transparent" },
  tabActive: { color: "#534AB7", fontWeight: 600, borderBottomColor: "#534AB7" },
  tabAdd: { padding: "10px 18px", fontSize: "13px", color: "#bbb", cursor: "pointer" },
  seasonHead: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" },
  seasonInfo: { fontSize: "13px", color: "#888", margin: 0 },
  empty: {
    background: "#FFF", border: "2px dashed #D3D1C7", borderRadius: "16px",
    padding: "40px", textAlign: "center", display: "flex",
    flexDirection: "column", alignItems: "center", gap: "8px",
  },
  emptyT: { fontSize: "16px", fontWeight: 600, color: "#444", margin: 0 },
  emptyD: { fontSize: "14px", color: "#888", margin: 0, lineHeight: 1.5 },
  epList: { display: "flex", flexDirection: "column", gap: "12px" },
  epCard: { background: "#FFF", border: "1px solid #E8E6E1", borderRadius: "14px", padding: "16px 20px" },
  epTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  epLeft: { display: "flex", alignItems: "center", gap: "10px" },
  epNum: { background: "#F1EFE8", color: "#5F5E5A", fontSize: "11px", padding: "3px 8px", borderRadius: "6px", fontWeight: 600 },
  epTitle: { fontSize: "14px", fontWeight: 600 },
  epRight: { display: "flex", alignItems: "center", gap: "8px" },
  dur: { fontSize: "11px", color: "#aaa" },
  statusSelect: {
    fontSize: "11px", fontWeight: 500, padding: "3px 8px", borderRadius: "6px",
    border: "none", outline: "none", cursor: "pointer",
  },
  delEp: { fontSize: "16px", color: "#ddd", cursor: "pointer" },
  olBox: { background: "#FAF9F7", borderRadius: "8px", padding: "10px 14px", marginBottom: "8px" },
  boxLabel: { fontSize: "10px", color: "#999", textTransform: "uppercase", letterSpacing: "0.8px", margin: "0 0 4px", fontWeight: 500 },
  boxText: { fontSize: "13px", margin: 0, lineHeight: 1.6 },
  aiBox: { background: "#EEEDFE", borderRadius: "8px", padding: "10px 14px" },
  aiLabel: { fontSize: "10px", color: "#534AB7", textTransform: "uppercase", letterSpacing: "0.8px", margin: "0 0 4px", fontWeight: 500 },
  aiText: { fontSize: "13px", color: "#3C3489", margin: 0, lineHeight: 1.6 },
  genBox: {
    border: "1px dashed #D3D1C7", borderRadius: "8px", padding: "14px",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  genBtn: {
    background: "transparent", border: "1px solid #534AB7", color: "#534AB7",
    padding: "7px 16px", borderRadius: "8px", fontSize: "12px", cursor: "pointer", fontWeight: 500,
  },
};
