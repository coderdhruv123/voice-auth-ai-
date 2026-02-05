const API_BASE = import.meta.env.VITE_API_BASE_URL;

export async function analyzeAudioFile(file: File) {

  const formData = new FormData();
  formData.append("audio", file);

  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    throw new Error("Audio analysis failed");
  }

  return response.json();
}
