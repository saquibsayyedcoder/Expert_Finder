import { useEffect, useRef, useState } from 'react';

/**
 * Runs an async fetcher whenever `deps` change, exposing { data, loading, error, reload }.
 * Centralizes the loading/empty/error pattern used across every page.
 */
export function useApi(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const attempt = useRef(0);

  const load = () => {
    const current = ++attempt.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    fetcher()
      .then((data) => {
        if (attempt.current === current) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (attempt.current === current) setState({ data: null, loading: false, error: error.message });
      });
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, deps);

  return { ...state, reload: load };
}
