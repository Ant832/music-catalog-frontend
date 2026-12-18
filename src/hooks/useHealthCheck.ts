import { useEffect, useState } from 'react';
import { checkHealth } from '../lib/api';

export type HealthStatus = 'idle' | 'checking' | 'online' | 'offline';

export function useHealthCheck(apiUrl: string) {
  const [status, setStatus] = useState<HealthStatus>(apiUrl ? 'checking' : 'idle');
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!apiUrl.trim()) {
      setStatus('idle');
      return;
    }

    const controller = new AbortController();
    setStatus('checking');

    checkHealth(apiUrl, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setStatus(res.status === 'ok' ? 'online' : 'offline');
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus('offline');
        }
      });

    return () => controller.abort();
  }, [apiUrl, retryToken]);

  const recheck = () => setRetryToken((t) => t + 1);

  return { status, recheck };
}
