export interface Artist {
  id: number;
  name: string;
  genre: string | null;
}

export interface Album {
  id: number;
  artist_id: number;
  title: string;
  release_year: number | null;
}

export interface Song {
  id: number;
  album_id: number;
  title: string;
  track_number: number | null;
  duration_seconds: number | null;
}

export interface SongSearchItem {
  id: number;
  title: string;
  track_number: number | null;
  duration_seconds: number | null;
  album_id: number;
  album_title: string;
  artist_id: number;
  artist_name: string;
}

export interface PaginatedResponse<T> {
  total: number;
  limit: number;
  offset: number;
  items: T[];
}

export interface ArtistAlbumsResponse {
  artist: Artist;
  items: Album[];
}

export interface AlbumSongsResponse {
  album: Album;
  items: Song[];
}

export interface HealthResponse {
  status: string;
}

export interface ApiConfig {
  apiUrl: string;
  apiKey: string;
}
