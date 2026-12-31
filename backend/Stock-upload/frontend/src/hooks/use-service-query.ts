"use client";

import * as React from "react";

export interface ServiceQueryResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

/**
 * Lightweight client-side data-fetching hook for service adapters.
 * Keeps static Next.js builds working when no backend server is running
 * and fetches runtime data cleanly with cancellation on unmount.
 */
export function useServiceQuery<T>(
  fetcher: () => Promise<{ data: T }>,
  errorMessage: string = "Failed to load data from the API."
): ServiceQueryResult<T> {
  const fetcherRef = React.useRef(fetcher);
  fetcherRef.current = fetcher;

  const [data, setData] = React.useState<T | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [attempt, setAttempt] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetcherRef.current();
        if (!cancelled) {
          setData(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(err instanceof Error ? err.message : errorMessage);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [attempt, errorMessage]);

  const retry = React.useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  return { data, loading, error, retry };
}
