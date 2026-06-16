import { useState, useEffect, useCallback } from 'react';
import api from '../api/client';

/**
 * useFetch — Custom hook cho GET requests
 * Tự động fetch khi mount hoặc khi deps thay đổi
 * 
 * @param {string|null} endpoint - API path (null = skip fetch)
 * @param {object} params - Query params
 * @param {object} options - { fallback, deps, transform, enabled }
 * @returns {{ data, loading, error, refetch }}
 * 
 * Usage:
 *   const { data: products, loading } = useFetch('/api/products/featured');
 *   const { data: products } = useFetch('/api/products', { page: 0, size: 12 });
 *   const { data: brands } = useFetch('/api/suppliers', null, { fallback: [] });
 *   const { data } = useFetch(categoryId ? `/api/products/category/${categoryId}` : null);
 */
export function useFetch(endpoint, params = null, options = {}) {
  const { fallback = null, deps = [], transform = null, enabled = true } = options;

  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(!!endpoint && enabled);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!endpoint || !enabled) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.get(endpoint, params);
      const result = transform ? transform(res) : res.data ?? res;
      setData(result);
    } catch (err) {
      setError(err);
      if (fallback !== null) setData(fallback);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, JSON.stringify(params), enabled, ...deps]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

export default useFetch;