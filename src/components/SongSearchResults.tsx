import type { ApiError } from '../lib/api';
import { formatDuration } from '../lib/format';
import type { SongSearchItem } from '../types/catalog';
import { ArrowLeftIcon, SearchIcon } from './Icons';
import { Pagination } from './Pagination';
import { EmptyState, ErrorBanner, LoadingRows } from './StateMessage';

interface SongSearchResultsProps {
  query: string;
  songs: SongSearchItem[];
  total: number;
  limit: number;
  offset: number;
  isLoading: boolean;
  error: ApiError | null;
  isConfigured: boolean;
  onSelectSong: (song: SongSearchItem) => void;
  onChangeOffset: (nextOffset: number) => void;
  onClearSearch: () => void;
  onRetry: () => void;
  onOpenSettings: () => void;
}

export function SongSearchResults({
  query,
  songs,
  total,
  limit,
  offset,
  isLoading,
  error,
  isConfigured,
  onSelectSong,
  onChangeOffset,
  onClearSearch,
  onRetry,
  onOpenSettings,
}: SongSearchResultsProps) {
  return (
    <section className="panel" aria-labelledby="search-results-heading">
      <div className="search-results__header">
        <div>
          <button
            type="button"
            className="back-link"
            onClick={onClearSearch}
          >
            <ArrowLeftIcon size={15} />
            <span>Back to browsing</span>
          </button>
          <h1 id="search-results-heading" className="search-results__title">
            Results for &ldquo;{query}&rdquo;
          </h1>
        </div>
        {isConfigured && !error && !isLoading && (
          <span className="count-pill">
            {total} {total === 1 ? 'song' : 'songs'}
          </span>
        )}
      </div>

      {!isConfigured ? (
        <EmptyState
          title="Connect to API to search"
          description="Configure your API URL and key to search song titles."
          action={
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={onOpenSettings}
            >
              Configure API
            </button>
          }
        />
      ) : error ? (
        <ErrorBanner
          message={error.message}
          isUnauthorized={error.isUnauthorized}
          onRetry={onRetry}
          onConfigure={onOpenSettings}
        />
      ) : isLoading && songs.length === 0 ? (
        <LoadingRows count={7} />
      ) : songs.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={26} />}
          title="No matching songs"
          description={`No song titles contain "${query}". Try a shorter keyword or check spelling.`}
          action={
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onClearSearch}
            >
              Clear search
            </button>
          }
        />
      ) : (
        <>
          <div className={`table-wrap ${isLoading ? 'is-dimmed' : ''}`}>
            <table className="track-table track-table--interactive">
              <thead>
                <tr>
                  <th scope="col">Song</th>
                  <th scope="col">Artist</th>
                  <th scope="col">Album</th>
                  <th className="col-num hide-sm" scope="col">
                    Trk
                  </th>
                  <th className="col-duration" scope="col">
                    Length
                  </th>
                </tr>
              </thead>
              <tbody>
                {songs.map((song) => (
                  <tr
                    key={song.id}
                    onClick={() => onSelectSong(song)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectSong(song);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open ${song.title} on ${song.album_title} by ${song.artist_name}`}
                  >
                    <td className="col-title">{song.title}</td>
                    <td className="col-secondary">{song.artist_name}</td>
                    <td className="col-secondary">{song.album_title}</td>
                    <td className="col-num hide-sm">{song.track_number ?? '—'}</td>
                    <td className="col-duration">
                      {formatDuration(song.duration_seconds)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="search-results__footer">
            <Pagination
              total={total}
              limit={limit}
              offset={offset}
              onChangeOffset={onChangeOffset}
              disabled={isLoading}
            />
          </div>
        </>
      )}
    </section>
  );
}
