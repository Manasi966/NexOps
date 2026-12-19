import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';

/** GET helper with loading/error state and manual reload. */
export default function useFetch(url, params) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });
  const key = JSON.stringify(params || {});

  const load = useCallback(async () => {
    if (!url) return;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await api.get(url, { params: JSON.parse(key) });
      setState({ data: res.data.data, meta: res.data.meta || null, loading: false, error: null });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: getErrorMessage(err) }));
    }
  }, [url, key]);

  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}
