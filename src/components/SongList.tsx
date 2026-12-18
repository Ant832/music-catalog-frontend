import { useEffect, useRef } from 'react';
import type { ApiError } from '../lib/api';
import { formatDuration, formatTotalRuntime } from '../lib/format';
import type { Album, Artist, Song } from '../types/catalog';
import { AlbumCover } from './AlbumCover';
import { MusicNoteIcon } from './Icons';
import { EmptyState, ErrorBanner, LoadingRows } from './StateMessage';

interface SongListProps {
  album: Album | null;
  artist: Artist | null;
  songs: Song[];
  highlightedSongId: number | null;
  isLoading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  onOpenSettings: () => void;
}

export function SongList({
  album,
  artist,
  songs,
  highlightedSongId,
  isLoading,
  error,
  onRetry,
  onOpenSettings,
}: SongListProps) {
  const highlightedRef = useRef<HTMLTableRowElement | null>(null);

  useEffect(() => {
    if (highlightedSongId !== null && highlightedRef.current) {
      highlightedRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedSongId, songs]);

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

  if (isLoading && !album) {
    return (
      <section className="panel">
        <LoadingRows count={6} />
      </section>
    );
  }

  if (!album) return null;

  const runtime = formatTotalRuntime(songs.map((s) => s.duration_seconds));

  return (
    <section className="panel tracklist-panel" aria-labelledby="album-heading">
      <div className="album-header">
        <AlbumCover title={album.title} seed={album.id} size="lg" />
        <div className="album-header__meta">
          <div className="eyebrow">Album</div>
          <h2 id="album-heading" className="album-header__title">
            {album.title}
          </h2>
          <p className="album-header__subtitle">
            {artist && <span className="album-header__artist">{artist.name}</span>}
            {album.release_year && <span>{album.release_year}</span>}
            <span>
              {songs.length} {songs.length === 1 ? 'track' : 'tracks'}
            </span>
            {songs.length > 0 && <span>{runtime}</span>}
          </p>
        </div>
      </div>

      {songs.length === 0 ? (
        <EmptyState
          icon={<MusicNoteIcon size={26} />}
          title="No tracks found"
          description="This album does not have any songs listed."
        />
      ) : (
        <div className={`table-wrap ${isLoading ? 'is-dimmed' : ''}`}>
          <table className="track-table">
            <thead>
              <tr>
                <th className="col-num" scope="col">
                  #
                </th>
                <th scope="col">Title</th>
                <th className="col-duration" scope="col">
                  Length
                </th>
              </tr>
            </thead>
            <tbody>
              {songs.map((song, idx) => {
                const isHighlighted = song.id === highlightedSongId;
                return (
                  <tr
                    key={song.id}
                    ref={isHighlighted ? highlightedRef : null}
                    className={isHighlighted ? 'track-row--highlighted' : undefined}
                  >
                    <td className="col-num">{song.track_number ?? idx + 1}</td>
                    <td className="col-title">{song.title}</td>
                    <td className="col-duration">
                      {formatDuration(song.duration_seconds)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
