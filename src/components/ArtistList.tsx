import type { ApiError } from '../lib/api';
import { getInitials } from '../lib/format';
import type { Artist } from '../types/catalog';
import { Pagination } from './Pagination';
import { SearchBar } from './SearchBar';
import { EmptyState, ErrorBanner, LoadingRows } from './StateMessage';

interface ArtistListProps {
  artists: Artist[];
  total: number;
  limit: number;
  offset: number;
  filterQuery: string;
  selectedArtistId: number | null;
  isLoading: boolean;
  error: ApiError | null;
  isConfigured: boolean;
  onFilterChange: (value: string) => void;
  onSelectArtist: (artistId: number) => void;
  onChangeOffset: (nextOffset: number) => void;
  onRetry: () => void;
  onOpenSettings: () => void;
}

export function ArtistList({
  artists,
  total,
  limit,
  offset,
  filterQuery,
  selectedArtistId,
  isLoading,
  error,
  isConfigured,
  onFilterChange,
  onSelectArtist,
  onChangeOffset,
  onRetry,
  onOpenSettings,
}: ArtistListProps) {
  return (
    <aside className="sidebar" aria-label="Artists">
      <div className="sidebar__header">
        <div className="sidebar__title-row">
          <h2 className="section-label">Artists</h2>
          {isConfigured && !error && (
            <span className="count-pill" aria-label={`${total} total artists`}>
              {total}
            </span>
          )}
        </div>
        <SearchBar
          value={filterQuery}
          onChange={onFilterChange}
          placeholder="Filter artists…"
          label="Filter artists by name"
          compact
        />
      </div>

      <div className="sidebar__body">
        {!isConfigured ? (
          <EmptyState
            title="Connect to API"
            description="Add your API URL and key to start browsing artists."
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
        ) : isLoading && artists.length === 0 ? (
          <LoadingRows count={8} />
        ) : artists.length === 0 ? (
          <EmptyState
            title="No artists found"
            description={
              filterQuery
                ? `No artist names match "${filterQuery}".`
                : 'The catalog has no artists yet.'
            }
            action={
              filterQuery ? (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => onFilterChange('')}
                >
                  Clear filter
                </button>
              ) : undefined
            }
          />
        ) : (
          <ul className={`artist-list ${isLoading ? 'is-dimmed' : ''}`} role="list">
            {artists.map((artist) => {
              const active = artist.id === selectedArtistId;
              return (
                <li key={artist.id}>
                  <button
                    type="button"
                    className={`artist-row ${active ? 'artist-row--active' : ''}`}
                    onClick={() => onSelectArtist(artist.id)}
                    aria-current={active ? 'true' : undefined}
                  >
                    <span className="artist-row__avatar" aria-hidden="true">
                      {getInitials(artist.name)}
                    </span>
                    <span className="artist-row__info">
                      <span className="artist-row__name">{artist.name}</span>
                      <span className="artist-row__genre">
                        {artist.genre ?? 'Unknown genre'}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {isConfigured && !error && (
        <div className="sidebar__footer">
          <Pagination
            total={total}
            limit={limit}
            offset={offset}
            onChangeOffset={onChangeOffset}
            disabled={isLoading}
            compact
          />
        </div>
      )}
    </aside>
  );
}
