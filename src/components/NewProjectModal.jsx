import { useState } from "react";

export default function NewProjectModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: "",
    type: "WEB_SERIES",
    genre: "THRILLER",
    platform: "YOUTUBE",
    logline: "",
  });
  const [loading, setLoading] = useState(false);

  const set = (field, value) => setForm({ ...form, [field]: value });

  const handleSubmit = async () => {
    if (!form.title.trim()) return;
    setLoading(true);
    await onSubmit(form);
    setLoading(false);
  };

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={(e) => e.stopPropagation()}>
        <div style={s.header}>
          <h2 style={s.title}>Create new project</h2>
          <span style={s.close} onClick={onClose}>&times;</span>
        </div>

        <div style={s.group}>
          <label style={s.label}>Project title *</label>
          <input type="text" placeholder="e.g. Dark Streets" value={form.title}
            onChange={(e) => set("title", e.target.value)} style={s.input} autoFocus />
        </div>

        <div style={s.row}>
          <div style={s.group}>
            <label style={s.label}>Type</label>
            <select value={form.type} onChange={(e) => set("type", e.target.value)} style={s.select}>
              <option value="WEB_SERIES">Web Series</option>
              <option value="SHORT_FILM">Short Film</option>
              <option value="FEATURE_FILM">Feature Film</option>
            </select>
          </div>
          <div style={s.group}>
            <label style={s.label}>Genre</label>
            <select value={form.genre} onChange={(e) => set("genre", e.target.value)} style={s.select}>
              <option value="THRILLER">Thriller</option>
              <option value="COMEDY">Comedy</option>
              <option value="DRAMA">Drama</option>
              <option value="SCI_FI">Sci-Fi</option>
              <option value="HORROR">Horror</option>
              <option value="ACTION">Action</option>
              <option value="ROMANCE">Romance</option>
            </select>
          </div>
        </div>

        <div style={s.group}>
          <label style={s.label}>Platform</label>
          <select value={form.platform} onChange={(e) => set("platform", e.target.value)} style={s.select}>
            <option value="YOUTUBE">YouTube</option>
            <option value="INSTAGRAM">Instagram Reels</option>
            <option value="TIKTOK">TikTok</option>
            <option value="OTT">OTT (Netflix/Prime)</option>
          </select>
        </div>

        <div style={s.group}>
          <label style={s.label}>Logline</label>
          <textarea rows={3} placeholder="Describe your project in one or two lines..."
            value={form.logline} onChange={(e) => set("logline", e.target.value)} style={s.textarea} />
        </div>

        <div style={s.actions}>
          <button style={s.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={s.submitBtn} onClick={handleSubmit} disabled={loading}>
            {loading ? "Creating..." : "Create project"}
          </button>
        </div>
      </div>
    </div>
  );
}

const s = {
  overlay: {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.45)", display: "flex",
    alignItems: "center", justifyContent: "center", zIndex: 1000,
  },
  modal: { background: "#FFF", borderRadius: "16px", padding: "28px", width: "480px", maxWidth: "92vw" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" },
  title: { fontSize: "18px", fontWeight: 600, margin: 0 },
  close: { fontSize: "24px", color: "#999", cursor: "pointer", lineHeight: 1 },
  group: { marginBottom: "16px", flex: 1 },
  row: { display: "flex", gap: "12px" },
  label: { fontSize: "12px", fontWeight: 500, color: "#666", display: "block", marginBottom: "6px" },
  input: {
    width: "100%", padding: "10px 12px", border: "1px solid #E8E6E1",
    borderRadius: "8px", fontSize: "14px", background: "#FAF9F7",
    outline: "none", boxSizing: "border-box",
  },
  select: {
    width: "100%", padding: "10px 12px", border: "1px solid #E8E6E1",
    borderRadius: "8px", fontSize: "14px", background: "#FAF9F7",
    outline: "none", boxSizing: "border-box",
  },
  textarea: {
    width: "100%", padding: "10px 12px", border: "1px solid #E8E6E1",
    borderRadius: "8px", fontSize: "14px", background: "#FAF9F7",
    outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit",
  },
  actions: { display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "24px" },
  cancelBtn: {
    background: "transparent", color: "#666", border: "1px solid #D3D1C7",
    padding: "10px 20px", borderRadius: "10px", fontSize: "14px", cursor: "pointer",
  },
  submitBtn: {
    background: "#534AB7", color: "#fff", border: "none",
    padding: "10px 20px", borderRadius: "10px", fontSize: "14px",
    fontWeight: 500, cursor: "pointer",
  },
};
