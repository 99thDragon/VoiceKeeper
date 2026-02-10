import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Voice Profiles
export async function createVoiceProfile(name: string, description?: string) {
  const res = await api.post("/voices/", { name, description });
  return res.data;
}

export async function listVoiceProfiles() {
  const res = await api.get("/voices/");
  return res.data;
}

export async function getVoiceProfile(id: number) {
  const res = await api.get(`/voices/${id}`);
  return res.data;
}

export async function deleteVoiceProfile(id: number) {
  await api.delete(`/voices/${id}`);
}

export async function trainVoice(voiceId: number) {
  const res = await api.post(`/voices/${voiceId}/train`);
  return res.data;
}

export async function getTrainingStatus(voiceId: number) {
  const res = await api.get(`/voices/${voiceId}/training-status`);
  return res.data;
}

// Audio Samples
export async function uploadSample(
  voiceId: number,
  file: File,
  transcript?: string
) {
  const formData = new FormData();
  formData.append("file", file);
  if (transcript) {
    formData.append("transcript", transcript);
  }
  const res = await api.post(`/samples/${voiceId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function listSamples(voiceId: number) {
  const res = await api.get(`/samples/${voiceId}`);
  return res.data;
}

export async function deleteSample(voiceId: number, sampleId: number) {
  await api.delete(`/samples/${voiceId}/${sampleId}`);
}

// Text-to-Speech Generation
export async function generateSpeech(voiceId: number, text: string) {
  const res = await api.post("/generate/", { voice_id: voiceId, text });
  return res.data;
}

export default api;
