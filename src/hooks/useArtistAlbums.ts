import { useCallback, useEffect, useState } from 'react';
import { ApiError, fetchArtistAlbums } from '../lib/api';
import type { Album, ApiConfig, Artist } from '../types/catalog';

export function useArtistAlbums(config: ApiConfig, artistId: number | null) {
  const [artist, setArtist] = useState<Artist | null>(null);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    if (artistId === null || !config.apiUrl || !config.apiKey) {
      setArtist(null);
      setAlbums([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchArtistAlbums(config, artistId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setArtist(data.artist);
          setAlbums(data.items);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setArtist(null);
        setAlbums([]);
        setError(
          err instanceof ApiError ? err : new ApiError(0, 'Failed to load albums.'),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [config.apiUrl, config.apiKey, artistId, reloadToken]);

  return {
    artist,
    albums,
    isLoading,
    error,
    isUnauthorized: Boolean(error?.isUnauthorized),
    refetch,
  };
}
