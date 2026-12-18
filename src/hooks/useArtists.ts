import { useCallback, useEffect, useState } from 'react';
import { ApiError, fetchArtists } from '../lib/api';
import type { ApiConfig, Artist } from '../types/catalog';

interface UseArtistsOptions {
  query?: string;
  limit?: number;
  offset?: number;
  enabled?: boolean;
}

export function useArtists(config: ApiConfig, options: UseArtistsOptions = {}) {
  const { query = '', limit = 20, offset = 0, enabled = true } = options;

  const [artists, setArtists] = useState<Artist[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!enabled || !config.apiUrl || !config.apiKey) {
      setArtists([]);
      setTotal(0);
      setIsLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchArtists(config, {
      q: query || undefined,
      limit,
      offset,
      signal: controller.signal,
    })
      .then((data) => {
        if (!controller.signal.aborted) {
          setArtists(data.items);
          setTotal(data.total);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof ApiError ? err : new ApiError(0, 'Failed to load artists.'),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [config.apiUrl, config.apiKey, query, limit, offset, enabled, reloadToken]);

  return {
    artists,
    total,
    isLoading,
    error,
    isUnauthorized: Boolean(error?.isUnauthorized),
    refetch,
  };
}
