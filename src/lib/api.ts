import type {
  Album,
  AlbumSongsResponse,
  ApiConfig,
  Artist,
  ArtistAlbumsResponse,
  HealthResponse,
  PaginatedResponse,
  SongSearchItem,
} from '../types/catalog';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }
}

export function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

function buildUrl(
  baseUrl: string,
  path: string,
  params?: Record<string, string | number | undefined>,
): string {
  const normalized = normalizeBaseUrl(baseUrl);
  const url = new URL(`${normalized}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: unknown };
    if (typeof body.detail === 'string') {
      return body.detail;
    }
    if (Array.isArray(body.detail) && body.detail.length > 0) {
      const first = body.detail[0] as { msg?: unknown };
      if (typeof first?.msg === 'string') {
        return first.msg;
      }
    }
  } catch {
    // Fall back to HTTP status text when the response body isn't JSON.
  }
  return response.statusText || `Request failed with status ${response.status}`;
}

async function requestJson<T>(
  config: ApiConfig,
  path: string,
  options: {
    params?: Record<string, string | number | undefined>;
    signal?: AbortSignal;
    authenticated?: boolean;
  } = {},
): Promise<T> {
  const { params, signal, authenticated = true } = options;
  const baseUrl = normalizeBaseUrl(config.apiUrl);

  if (!baseUrl) {
    throw new ApiError(0, 'API URL is not configured.');
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (authenticated) {
    if (!config.apiKey.trim()) {
      throw new ApiError(401, 'API key is required.');
    }
    headers['X-API-Key'] = config.apiKey.trim();
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(baseUrl, path, params), {
      method: 'GET',
      headers,
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      0,
      'Could not reach the API. Verify the URL, that the server is running, and that CORS allows this origin.',
    );
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(response.status, message);
  }

  return (await response.json()) as T;
}

export function checkHealth(apiUrl: string, signal?: AbortSignal): Promise<HealthResponse> {
  return requestJson<HealthResponse>(
    { apiUrl, apiKey: '' },
    '/health',
    { signal, authenticated: false },
  );
}

export function fetchArtists(
  config: ApiConfig,
  options: { q?: string; limit?: number; offset?: number; signal?: AbortSignal } = {},
): Promise<PaginatedResponse<Artist>> {
  return requestJson<PaginatedResponse<Artist>>(config, '/artists', {
    params: {
      q: options.q?.trim() || undefined,
      limit: options.limit,
      offset: options.offset,
    },
    signal: options.signal,
  });
}

export function fetchArtistAlbums(
  config: ApiConfig,
  artistId: number,
  signal?: AbortSignal,
): Promise<ArtistAlbumsResponse> {
  return requestJson<ArtistAlbumsResponse>(config, `/artists/${artistId}/albums`, { signal });
}

export function fetchAlbum(
  config: ApiConfig,
  albumId: number,
  signal?: AbortSignal,
): Promise<Album> {
  return requestJson<Album>(config, `/albums/${albumId}`, { signal });
}

export function fetchAlbumSongs(
  config: ApiConfig,
  albumId: number,
  signal?: AbortSignal,
): Promise<AlbumSongsResponse> {
  return requestJson<AlbumSongsResponse>(config, `/albums/${albumId}/songs`, { signal });
}

export function searchSongs(
  config: ApiConfig,
  query: string,
  options: { limit?: number; offset?: number; signal?: AbortSignal } = {},
): Promise<PaginatedResponse<SongSearchItem>> {
  return requestJson<PaginatedResponse<SongSearchItem>>(config, '/songs', {
    params: {
      q: query.trim(),
      limit: options.limit,
      offset: options.offset,
    },
    signal: options.signal,
  });
}
