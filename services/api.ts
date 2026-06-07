import axios from "axios";
import { SeedTrack, Recommendation } from "../types";

// 1. Konfigurasi dasar Axios
const apiClient = axios.create({
  // Gunakan env variable, atau default ke localhost backend FastAPI-mu
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// 2. Fungsi Search
export const searchTracks = async (query: string): Promise<SeedTrack[]> => {
  try {
    const response = await apiClient.get(`/search`, {
      params: { q: query },
    });
    return response.data.tracks || [];
  } catch (error) {
    console.error("Error saat mencari lagu:", error);
    throw error;
  }
};

// 3. Fungsi Get Recommendations (Tanpa use_genre karena backend v4 sudah gabung)
export const getRecommendations = async (
  trackId: string,
  count: number
): Promise<Recommendation[]> => {
  try {
    const response = await apiClient.post(`/recommend`, {
      track_id: trackId,
      n: count,
    });
    return response.data.recommendations || [];
  } catch (error) {
    console.error("Error saat generate rekomendasi:", error);
    throw error;
  }
};

// 4. Fungsi Get AI Description
export const getTrackDescription = async (
  track: Recommendation,
  signal?: AbortSignal
): Promise<{ description: string; cached: boolean }> => {
  try {
    const response = await apiClient.get(`/describe`, {
      params: {
        track_name: track.track_name,
        artist: track.artists,
        energy: track.energy,
        tempo: track.tempo,
        danceability: track.danceability,
        valence: track.valence,
        acousticness: track.acousticness,
        genre: track.genre || "Unknown",
      },
      signal, // Mengizinkan pembatalan request (AbortController)
    });
    return response.data;
  } catch (error: any) {
    // Tangkap eror spesifik dari Axios
    if (axios.isCancel(error)) {
      throw new Error("Request dibatalkan");
    }
    if (error.response?.status === 429) {
      throw new Error("429"); // Flag khusus untuk limit API
    }
    console.error("Error saat memanggil Gemini AI:", error);
    throw error;
  }
};