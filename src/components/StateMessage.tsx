import type { ReactNode } from 'react';
import { AlertIcon, KeyIcon, RefreshIcon } from './Icons';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="state-empty">
      {icon && <div className="state-empty__icon">{icon}</div>}
      <h3 className="state-empty__title">{title}</h3>
      {description && <p className="state-empty__desc">{description}</p>}
      {action && <div className="state-empty__action">{action}</div>}
    </div>
  );
}

interface ErrorBannerProps {
  message: string;
  isUnauthorized?: boolean;
  onRetry?: () => void;
  onConfigure?: () => void;
}

export function ErrorBanner({
  message,
  isUnauthorized = false,
  onRetry,
  onConfigure,
}: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      <div className="error-banner__body">
        <span className="error-banner__icon">
          {isUnauthorized ? <KeyIcon size={18} /> : <AlertIcon size={18} />}
        </span>
        <div>
          <p className="error-banner__title">
            {isUnauthorized ? 'Authentication required' : 'Request failed'}
          </p>
          <p className="error-banner__message">{message}</p>
        </div>
      </div>
      <div className="error-banner__actions">
        {isUnauthorized && onConfigure && (
          <button type="button" className="btn btn--primary btn--sm" onClick={onConfigure}>
            <KeyIcon size={14} />
            <span>Set API Key</span>
          </button>
        )}
        {!isUnauthorized && onRetry && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onRetry}>
            <RefreshIcon size={14} />
            <span>Retry</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function LoadingRows({ count = 6 }: { count?: number }) {
  return (
    <div className="skeleton-list" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="skeleton-row"
          style={{ width: `${82 - (idx % 3) * 10}%` }}
        />
      ))}
    </div>
  );
}
