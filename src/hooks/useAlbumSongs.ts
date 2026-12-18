import { useCallback, useEffect, useState } from 'react';
import { ApiError, fetchAlbumSongs } from '../lib/api';
import type { Album, ApiConfig, Song } from '../types/catalog';

export function useAlbumSongs(config: ApiConfig, albumId: number | null) {
  const [album, setAlbum] = useState<Album | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    if (albumId === null || !config.apiUrl || !config.apiKey) {
      setAlbum(null);
      setSongs([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchAlbumSongs(config, albumId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setAlbum(data.album);
          setSongs(data.items);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setAlbum(null);
        setSongs([]);
        setError(
          err instanceof ApiError ? err : new ApiError(0, 'Failed to load songs.'),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [config.apiUrl, config.apiKey, albumId, reloadToken]);

  return {
    album,
    songs,
    isLoading,
    error,
    isUnauthorized: Boolean(error?.isUnauthorized),
    refetch,
  };
}
