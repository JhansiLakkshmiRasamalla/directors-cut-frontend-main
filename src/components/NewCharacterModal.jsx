import { useState } from "react";

export default function NewCharacterModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: "",
    role: "PROTAGONIST",
    backstory: "",
  });
  const [loading, setLoading] = useState(false);

  const set = (field, value) => setForm({ ...form, [field]: value });

  const handleSubmit = async () => {
    if (!form.name.trim()) return;
    setLoading(true);
    await onSubmit(form);
    setLoading(false);
  };

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={(e) => e.stopPropagation()}>
        <div style={s.header}>
          <h2 style={s.title}>Add character</h2>
          <span style={s.close} onClick={onClose}>&times;</span>
        </div>

        <div style={s.group}>
          <label style={s.label}>Character name *</label>
          <input type="text" placeholder="e.g. Ravi" value={form.name}
            onChange={(e) => set("name", e.target.value)} style={s.input} autoFocus />
        </div>

        <div style={s.group}>
          <label style={s.label}>Role</label>
          <select value={form.role} onChange={(e) => set("role", e.target.value)} style={s.select}>
            <option value="PROTAGONIST">Protagonist</option>
            <option value="ANTAGONIST">Antagonist</option>
            <option value="SUPPORTING">Supporting</option>
            <option value="MINOR">Minor</option>
          </select>
        </div>

        <div style={s.group}>
          <label style={s.label}>Backstory</label>
          <textarea rows={4} placeholder="Write the character's backstory, motivation, personality..."
            value={form.backstory} onChange={(e) => set("backstory", e.target.value)} style={s.textarea} />
        </div>

        <div style={s.actions}>
          <button style={s.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={s.submitBtn} onClick={handleSubmit} disabled={loading}>
            {loading ? "Adding..." : "Add character"}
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
  modal: { background: "#FFF", borderRadius: "16px", padding: "28px", width: "460px", maxWidth: "92vw" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" },
  title: { fontSize: "18px", fontWeight: 600, margin: 0 },
  close: { fontSize: "24px", color: "#999", cursor: "pointer", lineHeight: 1 },
  group: { marginBottom: "16px" },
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
