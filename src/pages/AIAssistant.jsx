import { useState, useRef, useEffect } from "react";
import { getProjects, getSeasons, getEpisodes } from "../services/api";
import axios from "axios";

const API_URL = "http://localhost:8080/api";

const quickPrompts = [
  "Suggest a plot twist for my thriller series",
  "How should I end Season 1 with a cliffhanger?",
  "Give me 5 one-liner ideas for a comedy web series",
  "What makes a great opening scene for a web series?",
  "Help me develop a morally grey antagonist",
  "Compare 3-act vs 5-act structure for web series",
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm your AI creative assistant. I can help with story ideas, character development, plot analysis, and more. Ask me anything about your projects or filmmaking in general.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    getProjects().then((r) => setProjects(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text.trim()) return;

    const userMsg = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // Build context from selected project
      let context = "";
      if (selectedProject) {
        const proj = projects.find((p) => String(p.id) === selectedProject);
        if (proj) {
          context = `Project context: "${proj.title}" (${proj.type}, ${proj.genre}, platform: ${proj.platform}). Logline: ${proj.logline || "N/A"}. `;
          try {
            const seasonsRes = await getSeasons(selectedProject);
            for (const season of seasonsRes.data) {
              const epsRes = await getEpisodes(season.id);
              if (epsRes.data.length > 0) {
                context += `Season ${season.seasonNumber} episodes: `;
                context += epsRes.data.map((e) =>
                  `Ep${e.episodeNumber}: ${e.oneLiner}`
                ).join("; ") + ". ";
              }
            }
          } catch (e) { /* ignore */ }
        }
      }

      const res = await axios.post(`${API_URL}/ai/chat`, {
        message: text,
        context: context,
      });

      setMessages((prev) => [...prev, { role: "assistant", content: res.data.response }]);
    } catch (err) {
      setMessages((prev) => [...prev, {
        role: "assistant",
        content: "Sorry, I couldn't process that. Make sure the backend is running and Claude API key is set.",
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.h1}>AI Assistant</h1>
          <p style={s.sub}>Your creative partner for storytelling</p>
        </div>
        <div style={s.projectSelect}>
          <label style={s.pLabel}>Context:</label>
          <select value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)} style={s.pSelect}>
            <option value="">General (no project)</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Chat area */}
      <div style={s.chatArea}>
        <div style={s.messages}>
          {messages.map((msg, i) => (
            <div key={i} style={msg.role === "user" ? s.userRow : s.assistantRow}>
              <div style={msg.role === "user" ? s.userBubble : s.assistantBubble}>
                {msg.role === "assistant" && <span style={s.aiTag}>AI</span>}
                <p style={s.msgText}>{msg.content}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div style={s.assistantRow}>
              <div style={s.assistantBubble}>
                <span style={s.aiTag}>AI</span>
                <p style={s.msgText}>Thinking...</p>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        {messages.length <= 1 && (
          <div style={s.quickGrid}>
            {quickPrompts.map((q) => (
              <div key={q} style={s.quickCard} onClick={() => sendMessage(q)}>
                <p style={s.quickText}>{q}</p>
              </div>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={s.inputRow}>
          <input
            type="text"
            placeholder="Ask anything about storytelling, plot, characters..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && sendMessage(input)}
            style={s.input}
            disabled={loading}
          />
          <button style={s.sendBtn} onClick={() => sendMessage(input)} disabled={loading || !input.trim()}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { padding: "28px 36px", maxWidth: "900px", height: "calc(100vh - 56px)", display: "flex", flexDirection: "column" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  h1: { fontSize: "22px", fontWeight: 700, margin: 0, letterSpacing: "-0.5px" },
  sub: { fontSize: "14px", color: "#888", margin: "4px 0 0" },
  projectSelect: { display: "flex", alignItems: "center", gap: "8px" },
  pLabel: { fontSize: "13px", color: "#666" },
  pSelect: {
    padding: "8px 12px", border: "1px solid #E8E6E1", borderRadius: "8px",
    fontSize: "13px", background: "#FAF9F7", outline: "none",
  },
  chatArea: {
    flex: 1, display: "flex", flexDirection: "column",
    background: "#FFF", border: "1px solid #E8E6E1", borderRadius: "16px",
    overflow: "hidden",
  },
  messages: { flex: 1, overflow: "auto", padding: "20px" },
  userRow: { display: "flex", justifyContent: "flex-end", marginBottom: "12px" },
  assistantRow: { display: "flex", justifyContent: "flex-start", marginBottom: "12px" },
  userBubble: {
    background: "#534AB7", color: "#fff", borderRadius: "14px 14px 4px 14px",
    padding: "10px 16px", maxWidth: "75%",
  },
  assistantBubble: {
    background: "#F8F7F4", color: "#1a1a1a", borderRadius: "14px 14px 14px 4px",
    padding: "10px 16px", maxWidth: "75%",
  },
  aiTag: {
    fontSize: "10px", fontWeight: 600, color: "#534AB7",
    background: "#EEEDFE", padding: "2px 6px", borderRadius: "4px",
    marginBottom: "6px", display: "inline-block",
  },
  msgText: { fontSize: "14px", margin: 0, lineHeight: 1.6, whiteSpace: "pre-wrap" },
  quickGrid: {
    display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px",
    padding: "0 20px 16px",
  },
  quickCard: {
    background: "#FAF9F7", border: "1px solid #E8E6E1", borderRadius: "10px",
    padding: "12px 14px", cursor: "pointer",
  },
  quickText: { fontSize: "13px", color: "#555", margin: 0, lineHeight: 1.4 },
  inputRow: {
    display: "flex", gap: "10px", padding: "16px 20px",
    borderTop: "1px solid #E8E6E1",
  },
  input: {
    flex: 1, padding: "12px 16px", border: "1px solid #E8E6E1",
    borderRadius: "10px", fontSize: "14px", background: "#FAF9F7",
    outline: "none", boxSizing: "border-box",
  },
  sendBtn: {
    background: "#534AB7", color: "#fff", border: "none",
    padding: "12px 24px", borderRadius: "10px", fontSize: "14px",
    fontWeight: 500, cursor: "pointer",
  },
};
