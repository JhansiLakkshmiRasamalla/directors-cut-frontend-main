import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import ProjectView from "./pages/ProjectView";
import Characters from "./pages/Characters";
import AIAssistant from "./pages/AIAssistant";
import PitchDecks from "./pages/PitchDecks";

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <Sidebar />
        <main style={{ flex: 1, overflow: "auto", background: "#FAF9F7" }}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/projects/:projectId" element={<ProjectView />} />
            <Route path="/projects/:projectId/characters" element={<Characters />} />
            <Route path="/characters" element={<Characters />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/pitch-decks" element={<PitchDecks />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
