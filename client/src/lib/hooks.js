import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

/** Fetches an API path and exposes data, loading, error and a reload function. */
export function useApi(path, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = useCallback(() => {
    if (!path) return Promise.resolve();
    setState((s) => ({ ...s, loading: true }));
    return api.get(path)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => setState({ data: null, loading: false, error }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);

  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Codexus LMS` : 'Codexus LMS | Learn Without Limits';
  }, [title]);
}
