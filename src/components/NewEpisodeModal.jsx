import { useState } from "react";

export default function NewEpisodeModal({ onClose, onSubmit, nextNumber }) {
  const [form, setForm] = useState({
    episodeNumber: nextNumber || 1,
    title: "",
    oneLiner: "",
    durationTarget: "5-10 min",
  });
  const [loading, setLoading] = useState(false);

  const set = (field, value) => setForm({ ...form, [field]: value });

  const handleSubmit = async () => {
    if (!form.oneLiner.trim()) return;
    setLoading(true);
    await onSubmit(form);
    setLoading(false);
  };

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={(e) => e.stopPropagation()}>
        <div style={s.header}>
          <h2 style={s.title}>Add new episode</h2>
          <span style={s.close} onClick={onClose}>&times;</span>
        </div>

        <div style={s.group}>
          <label style={s.label}>Episode title</label>
          <input type="text" placeholder="e.g. The Discovery" value={form.title}
            onChange={(e) => set("title", e.target.value)} style={s.input} autoFocus />
        </div>

        <div style={s.row}>
          <div style={s.group}>
            <label style={s.label}>Episode number</label>
            <input type="number" value={form.episodeNumber}
              onChange={(e) => set("episodeNumber", parseInt(e.target.value) || 1)} style={s.input} />
          </div>
          <div style={s.group}>
            <label style={s.label}>Target duration</label>
            <select value={form.durationTarget} onChange={(e) => set("durationTarget", e.target.value)} style={s.select}>
              <option value="1-3 min">1-3 min (TikTok)</option>
              <option value="3-5 min">3-5 min (Reels)</option>
              <option value="5-10 min">5-10 min (YouTube)</option>
              <option value="10-15 min">10-15 min (YouTube)</option>
              <option value="15-30 min">15-30 min (OTT)</option>
            </select>
          </div>
        </div>

        <div style={s.group}>
          <label style={s.label}>Your one-liner *</label>
          <textarea rows={3} placeholder="Write your episode idea in one line..."
            value={form.oneLiner} onChange={(e) => set("oneLiner", e.target.value)} style={s.textarea} />
          <p style={s.hint}>Claude AI will expand this into a detailed episode summary</p>
        </div>

        <div style={s.actions}>
          <button style={s.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={s.submitBtn} onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Save episode"}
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
  hint: { fontSize: "12px", color: "#999", margin: "4px 0 0" },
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
