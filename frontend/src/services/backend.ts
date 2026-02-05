import axios from "axios";

const API_BASE = "http://localhost:5000/api";

export async function analyzeAudioBackend(file: Blob) {
  const formData = new FormData();
  formData.append("audio", file);

  const response = await axios.post(
    `${API_BASE}/analyze`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );

  return response.data;
}
