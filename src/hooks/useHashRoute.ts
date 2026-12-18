import { useCallback, useEffect, useState } from 'react';

export interface CatalogRoute {
  artistId: number | null;
  albumId: number | null;
  searchQuery: string;
}

function parsePositiveInt(raw: string | undefined): number | null {
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parseHash(hash: string): CatalogRoute {
  const clean = hash.replace(/^#/, '');
  if (!clean || clean === '/') {
    return { artistId: null, albumId: null, searchQuery: '' };
  }

  const [pathPart, queryPart] = clean.split('?');
  if (pathPart === '/search') {
    const params = new URLSearchParams(queryPart ?? '');
    return {
      artistId: null,
      albumId: null,
      searchQuery: params.get('q') ?? '',
    };
  }

  const artistAlbumMatch = pathPart.match(/^\/artists\/(\d+)\/albums\/(\d+)$/);
  if (artistAlbumMatch) {
    return {
      artistId: parsePositiveInt(artistAlbumMatch[1]),
      albumId: parsePositiveInt(artistAlbumMatch[2]),
      searchQuery: '',
    };
  }

  const artistMatch = pathPart.match(/^\/artists\/(\d+)$/);
  if (artistMatch) {
    return {
      artistId: parsePositiveInt(artistMatch[1]),
      albumId: null,
      searchQuery: '',
    };
  }

  return { artistId: null, albumId: null, searchQuery: '' };
}

function buildHash(route: CatalogRoute): string {
  const trimmed = route.searchQuery.trim();
  if (trimmed) {
    return `#/search?q=${encodeURIComponent(trimmed)}`;
  }
  if (route.artistId !== null && route.albumId !== null) {
    return `#/artists/${route.artistId}/albums/${route.albumId}`;
  }
  if (route.artistId !== null) {
    return `#/artists/${route.artistId}`;
  }
  return '#/';
}

export function useHashRoute() {
  const [route, setRoute] = useState<CatalogRoute>(() => parseHash(window.location.hash));

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((next: CatalogRoute, options?: { replace?: boolean }) => {
    const hash = buildHash(next);
    setRoute(next);
    if (window.location.hash !== hash) {
      if (options?.replace) {
        window.history.replaceState(null, '', hash);
      } else {
        window.location.hash = hash;
      }
    }
  }, []);

  return { route, navigate };
}
