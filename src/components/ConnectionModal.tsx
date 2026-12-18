import { useEffect, useState, type FormEvent } from 'react';
import { checkHealth, fetchArtists, normalizeBaseUrl } from '../lib/api';
import type { ApiConfig } from '../types/catalog';
import { CheckIcon, CloseIcon, EyeIcon, EyeOffIcon, KeyIcon } from './Icons';

interface ConnectionModalProps {
  isOpen: boolean;
  config: ApiConfig;
  hasCustomOverride: boolean;
  onSave: (next: ApiConfig) => void;
  onReset: () => void;
  onClose: () => void;
}

export function ConnectionModal({
  isOpen,
  config,
  hasCustomOverride,
  onSave,
  onReset,
  onClose,
}: ConnectionModalProps) {
  const [apiUrl, setApiUrl] = useState(config.apiUrl);
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [showKey, setShowKey] = useState(false);
  const [testState, setTestState] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setApiUrl(config.apiUrl);
      setApiKey(config.apiKey);
      setShowKey(false);
      setTestState('idle');
      setTestMessage('');
    }
  }, [isOpen, config.apiUrl, config.apiKey]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      apiUrl: normalizeBaseUrl(apiUrl),
      apiKey: apiKey.trim(),
    });
    onClose();
  };

  const handleTest = async () => {
    const cleaned = normalizeBaseUrl(apiUrl);
    if (!cleaned) {
      setTestState('error');
      setTestMessage('Enter an API URL first.');
      return;
    }
    setTestState('testing');
    setTestMessage('');
    try {
      const trimmedKey = apiKey.trim();
      if (trimmedKey) {
        await fetchArtists({ apiUrl: cleaned, apiKey: trimmedKey }, { limit: 1 });
        setTestState('ok');
        setTestMessage('Connected and API key verified.');
      } else {
        const res = await checkHealth(cleaned);
        if (res.status === 'ok') {
          setTestState('ok');
          setTestMessage('Connected to /health successfully.');
        } else {
          setTestState('error');
          setTestMessage(`Unexpected health status: ${res.status}`);
        }
      }
    } catch (err) {
      setTestState('error');
      setTestMessage(err instanceof Error ? err.message : 'Health check failed.');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="connection-modal-title"
      onClick={onClose}
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div className="modal__title-wrap">
            <KeyIcon size={18} />
            <h2 id="connection-modal-title">API Connection</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close connection settings"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal__form">
          <p className="modal__note">
            Connect to your local or deployed Music Catalog API. Overrides are stored only in this
            browser&apos;s local storage.
          </p>

          <label className="field">
            <span className="field__label">API Base URL</span>
            <input
              type="url"
              className="field__input"
              placeholder="http://localhost:8000"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span className="field__label">X-API-Key</span>
            <div className="field__password">
              <input
                type={showKey ? 'text' : 'password'}
                className="field__input"
                placeholder="Enter your API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
                autoComplete="off"
              />
              <button
                type="button"
                className="field__toggle"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
              >
                {showKey ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
              </button>
            </div>
          </label>

          <div className="modal__test-row">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={handleTest}
              disabled={testState === 'testing'}
            >
              {testState === 'testing' ? 'Testing…' : 'Test connection'}
            </button>
            {testMessage && (
              <span
                className={`modal__test-msg ${
                  testState === 'ok' ? 'modal__test-msg--ok' : 'modal__test-msg--err'
                }`}
              >
                {testState === 'ok' && <CheckIcon size={14} />}
                {testMessage}
              </span>
            )}
          </div>

          <div className="modal__footer">
            {hasCustomOverride ? (
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  onReset();
                  onClose();
                }}
              >
                Reset to defaults
              </button>
            ) : (
              <span />
            )}
            <div className="modal__footer-right">
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Save &amp; Connect
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
