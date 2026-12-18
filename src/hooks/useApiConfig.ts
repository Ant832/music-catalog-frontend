import { useCallback, useMemo, useState } from 'react';
import { normalizeBaseUrl } from '../lib/api';
import type { ApiConfig } from '../types/catalog';

const STORAGE_KEY_URL = 'music_catalog_api_url';
const STORAGE_KEY_KEY = 'music_catalog_api_key';

function getEnvDefaults(): ApiConfig {
  return {
    apiUrl: normalizeBaseUrl(import.meta.env.VITE_API_URL ?? ''),
    apiKey: (import.meta.env.VITE_API_KEY ?? '').trim(),
  };
}

function readStoredConfig(): Partial<ApiConfig> {
  try {
    const apiUrl = window.localStorage.getItem(STORAGE_KEY_URL);
    const apiKey = window.localStorage.getItem(STORAGE_KEY_KEY);
    return {
      apiUrl: apiUrl !== null ? normalizeBaseUrl(apiUrl) : undefined,
      apiKey: apiKey !== null ? apiKey.trim() : undefined,
    };
  } catch {
    return {};
  }
}

export function useApiConfig() {
  const defaults = useMemo(() => getEnvDefaults(), []);

  const [config, setConfigState] = useState<ApiConfig>(() => {
    const stored = readStoredConfig();
    return {
      apiUrl: stored.apiUrl || defaults.apiUrl,
      apiKey: stored.apiKey || defaults.apiKey,
    };
  });

  const [hasCustomOverride, setHasCustomOverride] = useState<boolean>(() => {
    const stored = readStoredConfig();
    return Boolean(stored.apiUrl || stored.apiKey);
  });

  const saveConfig = useCallback((next: ApiConfig) => {
    const normalized: ApiConfig = {
      apiUrl: normalizeBaseUrl(next.apiUrl),
      apiKey: next.apiKey.trim(),
    };
    setConfigState(normalized);
    setHasCustomOverride(true);
    try {
      window.localStorage.setItem(STORAGE_KEY_URL, normalized.apiUrl);
      window.localStorage.setItem(STORAGE_KEY_KEY, normalized.apiKey);
    } catch {
      // Ignore storage quota/privacy mode failures; state still updates for this session.
    }
  }, []);

  const resetConfig = useCallback(() => {
    setConfigState(defaults);
    setHasCustomOverride(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY_URL);
      window.localStorage.removeItem(STORAGE_KEY_KEY);
    } catch {
      // Ignore storage errors.
    }
  }, [defaults]);

  const isConfigured = Boolean(config.apiUrl && config.apiKey);

  return {
    config,
    defaults,
    isConfigured,
    hasCustomOverride,
    saveConfig,
    resetConfig,
  };
}
