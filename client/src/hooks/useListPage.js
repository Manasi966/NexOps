import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useFetch from './useFetch';

/**
 * Shared state for list pages: filters, pagination and fetching.
 * Filters are seeded from (and re-synced with) the URL query so links like
 * /incidents?severity=Critical and the header search work.
 */
export default function useListPage(endpoint, filterKeys) {
  const [searchParams] = useSearchParams();
  const fromUrl = () => Object.fromEntries(filterKeys.map((k) => [k, searchParams.get(k) || '']));
  const [filters, setFilters] = useState(fromUrl);
  const [page, setPage] = useState(1);

  const urlSignature = filterKeys.map((k) => searchParams.get(k) || '').join('|');
  useEffect(() => { setFilters(fromUrl()); setPage(1); }, [urlSignature]); // eslint-disable-line react-hooks/exhaustive-deps

  const params = useMemo(
    () => ({ ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)), page, limit: 10 }),
    [filters, page]
  );
  const { data, meta, loading, error, reload } = useFetch(endpoint, params);
  const setFilter = (key, value) => { setFilters((f) => ({ ...f, [key]: value })); setPage(1); };
  return { rows: data || [], meta, loading, error, reload, filters, setFilter, page, setPage };
}
