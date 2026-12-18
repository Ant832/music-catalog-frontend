import type { ApiError } from '../lib/api';
import type { Album, Artist } from '../types/catalog';
import { AlbumCover } from './AlbumCover';
import { DiscIcon } from './Icons';
import { EmptyState, ErrorBanner, LoadingRows } from './StateMessage';

interface AlbumGridProps {
  artist: Artist | null;
  albums: Album[];
  selectedAlbumId: number | null;
  isLoading: boolean;
  error: ApiError | null;
  onSelectAlbum: (albumId: number) => void;
  onRetry: () => void;
  onOpenSettings: () => void;
}

export function AlbumGrid({
  artist,
  albums,
  selectedAlbumId,
  isLoading,
  error,
  onSelectAlbum,
  onRetry,
  onOpenSettings,
}: AlbumGridProps) {
  if (error) {
    return (
      <ErrorBanner
        message={error.message}
        isUnauthorized={error.isUnauthorized}
        onRetry={onRetry}
        onConfigure={onOpenSettings}
      />
    );
  }

  if (isLoading && !artist) {
    return (
      <section className="panel">
        <LoadingRows count={4} />
      </section>
    );
  }

  if (!artist) return null;

  return (
    <section className="panel" aria-labelledby="artist-heading">
      <div className="artist-hero">
        <AlbumCover title={artist.name} seed={`artist-${artist.id}`} size="sm" />
        <div className="artist-hero__meta">
          <div className="eyebrow">Artist</div>
          <h1 id="artist-heading" className="artist-hero__name">
            {artist.name}
          </h1>
          <div className="artist-hero__details">
            {artist.genre && <span className="genre-tag">{artist.genre}</span>}
            <span className="meta-muted">
              {albums.length} {albums.length === 1 ? 'album' : 'albums'}
            </span>
          </div>
        </div>
      </div>

      <div className="section-heading-row">
        <h2 className="section-label">Discography</h2>
        {selectedAlbumId === null && albums.length > 0 && (
          <span className="meta-muted">Select an album to view its tracklist</span>
        )}
      </div>

      {albums.length === 0 ? (
        <EmptyState
          icon={<DiscIcon size={28} />}
          title="No albums found"
          description={`${artist.name} has no albums in this catalog.`}
        />
      ) : (
        <div className={`album-grid ${isLoading ? 'is-dimmed' : ''}`}>
          {albums.map((album) => {
            const active = album.id === selectedAlbumId;
            return (
              <button
                key={album.id}
                type="button"
                className={`album-card ${active ? 'album-card--active' : ''}`}
                onClick={() => onSelectAlbum(album.id)}
                aria-current={active ? 'true' : undefined}
              >
                <AlbumCover title={album.title} seed={album.id} size="md" />
                <div className="album-card__meta">
                  <span className="album-card__title">{album.title}</span>
                  <span className="album-card__year">
                    {album.release_year ?? 'Year unknown'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
