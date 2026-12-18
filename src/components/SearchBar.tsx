import { forwardRef } from 'react';
import { CloseIcon, SearchIcon } from './Icons';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  shortcutHint?: string;
  compact?: boolean;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  function SearchBar(
    { value, onChange, placeholder, label, shortcutHint, compact = false },
    ref,
  ) {
    return (
      <div className={`search-bar ${compact ? 'search-bar--compact' : ''}`}>
        <span className="search-bar__icon">
          <SearchIcon size={compact ? 14 : 16} />
        </span>
        <input
          ref={ref}
          type="search"
          className="search-bar__input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          autoComplete="off"
          spellCheck={false}
        />
        {value ? (
          <button
            type="button"
            className="search-bar__clear"
            onClick={() => onChange('')}
            aria-label={`Clear ${label.toLowerCase()}`}
          >
            <CloseIcon size={14} />
          </button>
        ) : shortcutHint ? (
          <kbd className="search-bar__kbd" aria-hidden="true">
            {shortcutHint}
          </kbd>
        ) : null}
      </div>
    );
  },
);
