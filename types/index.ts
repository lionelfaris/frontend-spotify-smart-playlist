export interface SeedTrack {
  id: string;
  name: string;
  artist: string;
  energy: number;
  tempo: number;
  danceability: number;
  acousticness: number;
  loudness: number;
  speechiness: number;
  instrumentalness: number;
  liveness: number;
  valence: number;
  genre?: string;
}

export interface Recommendation {
  track_id: string;
  track_name: string;
  artists: string;
  genre: string;
  energy: number;
  tempo: number;
  danceability: number;
  loudness: number;
  speechiness: number;
  acousticness: number;
  instrumentalness: number;
  liveness: number;
  valence: number;
  similarity_dist_percent: number; // Disinkronkan dengan backend terbaru
  rank?: number;
}