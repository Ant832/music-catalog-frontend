import { forwardRef } from 'react';
import type { HealthStatus } from '../hooks/useHealthCheck';
import { DiscIcon, SettingsIcon } from './Icons';
import { SearchBar } from './SearchBar';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onGoHome: () => void;
  healthStatus: HealthStatus;
  isConfigured: boolean;
  onOpenSettings: () => void;
}

const STATUS_LABELS: Record<HealthStatus, string> = {
  idle: 'Not configured',
  checking: 'Checking API…',
  online: 'API online',
  offline: 'API offline',
};

export const Header = forwardRef<HTMLInputElement, HeaderProps>(function Header(
  { searchQuery, onSearchChange, onGoHome, healthStatus, isConfigured, onOpenSettings },
  searchInputRef,
) {
  const pillState = !isConfigured ? 'idle' : healthStatus;
  const pillLabel = !isConfigured ? 'Set API key' : STATUS_LABELS[healthStatus];

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <button type="button" className="brand" onClick={onGoHome}>
          <span className="brand__mark">
            <DiscIcon size={22} />
          </span>
          <span className="brand__text">
            <span className="brand__name">Music Catalog</span>
            <span className="brand__sub">Artists · Albums · Songs</span>
          </span>
        </button>

        <div className="app-header__search">
          <SearchBar
            ref={searchInputRef}
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search songs by title…"
            label="Search songs by title"
            shortcutHint="/"
          />
        </div>

        <button
          type="button"
          className={`status-btn status-btn--${pillState}`}
          onClick={onOpenSettings}
          title="Configure API URL and key"
        >
          <span className="status-dot" aria-hidden="true" />
          <span className="status-btn__label">{pillLabel}</span>
          <SettingsIcon size={15} />
        </button>
      </div>
    </header>
  );
});
