import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: { "Content-Type": "application/json" },
});

// Projects
export const getProjects = () => api.get("/projects");
export const getProject = (id) => api.get(`/projects/${id}`);
export const createProject = (data) => api.post("/projects", data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const generatePitch = (id) => api.post(`/projects/${id}/generate-pitch`);

// Seasons
export const getSeasons = (projectId) => api.get(`/projects/${projectId}/seasons`);
export const createSeason = (projectId, data) => api.post(`/projects/${projectId}/seasons`, data);
export const generateArc = (seasonId) => api.post(`/seasons/${seasonId}/generate-arc`);

// Episodes
export const getEpisodes = (seasonId) => api.get(`/seasons/${seasonId}/episodes`);
export const createEpisode = (seasonId, data) => api.post(`/seasons/${seasonId}/episodes`, data);
export const generateSummary = (episodeId) => api.post(`/episodes/${episodeId}/generate-summary`);
export const updateEpisodeStatus = (episodeId, status) =>
  api.put(`/episodes/${episodeId}/status`, { status });
export const deleteEpisode = (episodeId) => api.delete(`/episodes/${episodeId}`);

// Characters
export const getCharacters = (projectId) => api.get(`/projects/${projectId}/characters`);
export const createCharacter = (projectId, data) => api.post(`/projects/${projectId}/characters`, data);
export const analyzeCharacterArc = (characterId) => api.post(`/characters/${characterId}/analyze-arc`);
export const deleteCharacter = (characterId) => api.delete(`/characters/${characterId}`);

export default api;
