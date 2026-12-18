import { useCallback, useEffect, useState } from 'react';
import { ApiError, searchSongs } from '../lib/api';
import type { ApiConfig, SongSearchItem } from '../types/catalog';

interface UseSongSearchOptions {
  limit?: number;
  offset?: number;
}

export function useSongSearch(
  config: ApiConfig,
  query: string,
  options: UseSongSearchOptions = {},
) {
  const { limit = 25, offset = 0 } = options;
  const trimmed = query.trim();

  const [songs, setSongs] = useState<SongSearchItem[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    // The backend requires ?q= with min_length=1 (returns 422 otherwise).
    if (!trimmed || !config.apiUrl || !config.apiKey) {
      setSongs([]);
      setTotal(0);
      setIsLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    searchSongs(config, trimmed, {
      limit,
      offset,
      signal: controller.signal,
    })
      .then((data) => {
        if (!controller.signal.aborted) {
          setSongs(data.items);
          setTotal(data.total);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setSongs([]);
        setTotal(0);
        setError(
          err instanceof ApiError ? err : new ApiError(0, 'Failed to search songs.'),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [config.apiUrl, config.apiKey, trimmed, limit, offset, reloadToken]);

  return {
    songs,
    total,
    isLoading,
    error,
    isUnauthorized: Boolean(error?.isUnauthorized),
    refetch,
  };
}
