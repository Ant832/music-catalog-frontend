import { useEffect, useRef, useState } from 'react';
import {
  AlbumGrid,
  ArtistList,
  ConnectionModal,
  EmptyState,
  Header,
  SongList,
  SongSearchResults,
} from './components';
import { ArrowLeftIcon, DiscIcon, KeyIcon } from './components/Icons';
import {
  useAlbumSongs,
  useApiConfig,
  useArtistAlbums,
  useArtists,
  useDebouncedValue,
  useHashRoute,
  useHealthCheck,
  useSongSearch,
} from './hooks';
import type { SongSearchItem } from './types/catalog';

const ARTISTS_PAGE_SIZE = 20;
const SONGS_PAGE_SIZE = 25;

export default function App() {
  const { config, isConfigured, hasCustomOverride, saveConfig, resetConfig } =
    useApiConfig();
  const { status: healthStatus, recheck: recheckHealth } = useHealthCheck(
    isConfigured ? '' : config.apiUrl,
  );
  const { route, navigate } = useHashRoute();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Artist list filtering + pagination
  const [artistFilter, setArtistFilter] = useState('');
  const [artistOffset, setArtistOffset] = useState(0);
  const debouncedArtistFilter = useDebouncedValue(artistFilter, 250);

  // Song search input + pagination (seeded from hash route on load/back-forward)
  const [songQuery, setSongQuery] = useState(route.searchQuery);
  const [songOffset, setSongOffset] = useState(0);
  const debouncedSongQuery = useDebouncedValue(songQuery, 250);

  // Optional track highlight when jumping from a song search result
  const [highlightedSongId, setHighlightedSongId] = useState<number | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Keep local search input aligned with browser hash changes (Back/Forward).
  useEffect(() => {
    setSongQuery((prev) => (prev === route.searchQuery ? prev : route.searchQuery));
  }, [route.searchQuery]);

  // Reset pagination when filters change.
  useEffect(() => {
    setArtistOffset(0);
  }, [debouncedArtistFilter]);

  useEffect(() => {
    setSongOffset(0);
  }, [debouncedSongQuery]);

  // Global "/" shortcut focuses the song search bar.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isSettingsOpen) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (e.key === '/' && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSettingsOpen]);

  const isSearching = debouncedSongQuery.trim().length > 0;
  const selectedArtistId = isSearching ? null : route.artistId;
  const selectedAlbumId = isSearching ? null : route.albumId;

  const artistsState = useArtists(config, {
    query: debouncedArtistFilter,
    limit: ARTISTS_PAGE_SIZE,
    offset: artistOffset,
    enabled: isConfigured,
  });

  const albumsState = useArtistAlbums(config, selectedArtistId);
  const songsState = useAlbumSongs(config, selectedAlbumId);

  const searchState = useSongSearch(config, debouncedSongQuery, {
    limit: SONGS_PAGE_SIZE,
    offset: songOffset,
  });

  const handleSongQueryChange = (value: string) => {
    setSongQuery(value);
    setHighlightedSongId(null);
    if (value.trim()) {
      navigate({ artistId: null, albumId: null, searchQuery: value }, { replace: true });
    } else if (route.searchQuery) {
      navigate({ artistId: null, albumId: null, searchQuery: '' }, { replace: true });
    }
  };

  const handleSelectArtist = (artistId: number) => {
    setSongQuery('');
    setHighlightedSongId(null);
    navigate({ artistId, albumId: null, searchQuery: '' });
  };

  const handleSelectAlbum = (albumId: number) => {
    if (route.artistId === null) return;
    setHighlightedSongId(null);
    navigate({ artistId: route.artistId, albumId, searchQuery: '' });
  };

  const handleSelectSearchSong = (song: SongSearchItem) => {
    setSongQuery('');
    setHighlightedSongId(song.id);
    navigate({
      artistId: song.artist_id,
      albumId: song.album_id,
      searchQuery: '',
    });
  };

  const handleGoHome = () => {
    setSongQuery('');
    setHighlightedSongId(null);
    navigate({ artistId: null, albumId: null, searchQuery: '' });
  };

  const handleSaveConfig = (next: { apiUrl: string; apiKey: string }) => {
    saveConfig(next);
    recheckHealth();
  };

  const handleResetConfig = () => {
    resetConfig();
    recheckHealth();
  };

  const effectiveHealthStatus = !isConfigured
    ? 'idle'
    : artistsState.error
      ? 'offline'
      : artistsState.hasLoaded
        ? 'online'
        : artistsState.isLoading
          ? 'checking'
          : healthStatus;

  const showMobileDetail = isSearching || selectedArtistId !== null;

  return (
    <div className="app-shell">
      <Header
        ref={searchInputRef}
        searchQuery={songQuery}
        onSearchChange={handleSongQueryChange}
        onGoHome={handleGoHome}
        healthStatus={effectiveHealthStatus}
        isConfigured={isConfigured}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className={`workspace ${showMobileDetail ? 'workspace--detail-open' : ''}`}>
        <ArtistList
          artists={artistsState.artists}
          total={artistsState.total}
          limit={ARTISTS_PAGE_SIZE}
          offset={artistOffset}
          filterQuery={artistFilter}
          selectedArtistId={route.artistId}
          isLoading={artistsState.isLoading}
          error={artistsState.error}
          isConfigured={isConfigured}
          onFilterChange={setArtistFilter}
          onSelectArtist={handleSelectArtist}
          onChangeOffset={setArtistOffset}
          onRetry={artistsState.refetch}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <div className="detail-pane">
          {showMobileDetail && !isSearching && (
            <button
              type="button"
              className="back-link mobile-only"
              onClick={handleGoHome}
            >
              <ArrowLeftIcon size={15} />
              <span>All artists</span>
            </button>
          )}

          {isSearching ? (
            <SongSearchResults
              query={debouncedSongQuery.trim()}
              songs={searchState.songs}
              total={searchState.total}
              limit={SONGS_PAGE_SIZE}
              offset={songOffset}
              isLoading={searchState.isLoading}
              error={searchState.error}
              isConfigured={isConfigured}
              onSelectSong={handleSelectSearchSong}
              onChangeOffset={setSongOffset}
              onClearSearch={handleGoHome}
              onRetry={searchState.refetch}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />
          ) : !isConfigured ? (
            <section className="panel welcome-panel">
              <EmptyState
                icon={<KeyIcon size={30} />}
                title="Connect to the Music Catalog API"
                description="Enter your deployed or local API URL and X-API-Key to browse artists, explore albums, and search songs."
                action={
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => setIsSettingsOpen(true)}
                  >
                    Configure API Connection
                  </button>
                }
              />
            </section>
          ) : selectedArtistId === null ? (
            <section className="panel welcome-panel">
              <EmptyState
                icon={<DiscIcon size={34} />}
                title="Explore the catalog"
                description={
                  artistsState.total > 0
                    ? `Pick one of ${artistsState.total} artists on the left to browse their albums, or press "/" to search songs by title.`
                    : 'Choose an artist from the sidebar to see their albums, or search for any song title above.'
                }
                action={
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => searchInputRef.current?.focus()}
                  >
                    Search songs
                  </button>
                }
              />
            </section>
          ) : (
            <div className="detail-stack">
              <AlbumGrid
                artist={albumsState.artist}
                albums={albumsState.albums}
                selectedAlbumId={selectedAlbumId}
                isLoading={albumsState.isLoading}
                error={albumsState.error}
                onSelectAlbum={handleSelectAlbum}
                onRetry={albumsState.refetch}
                onOpenSettings={() => setIsSettingsOpen(true)}
              />

              {selectedAlbumId !== null && (
                <SongList
                  album={songsState.album}
                  artist={albumsState.artist}
                  songs={songsState.songs}
                  highlightedSongId={highlightedSongId}
                  isLoading={songsState.isLoading}
                  error={songsState.error}
                  onRetry={songsState.refetch}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                />
              )}
            </div>
          )}
        </div>
      </main>

      <ConnectionModal
        isOpen={isSettingsOpen}
        config={config}
        hasCustomOverride={hasCustomOverride}
        onSave={handleSaveConfig}
        onReset={handleResetConfig}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
