import { useEffect, useState } from 'react';

export function useData(fetcher, key, enabled = true) {
  const [state, setState] = useState({ data: null, loading: Boolean(enabled), error: null });
  useEffect(() => {
    if (!enabled) {
      setState({ data: null, loading: false, error: null });
      return undefined;
    }
    const controller = new AbortController();
    let current = true;
    setState((previous) => ({ data: previous.data, loading: true, error: null }));
    Promise.resolve(fetcher(controller.signal)).then((data) => {
      if (current) setState({ data, loading: false, error: null });
    }).catch((error) => {
      if (current && error.name !== 'AbortError') setState((previous) => ({ ...previous, loading: false, error }));
    });
    return () => {
      current = false;
      controller.abort();
    };
  }, [fetcher, key, enabled]);
  return state;
}
