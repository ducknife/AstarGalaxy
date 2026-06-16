import { useState, useCallback } from 'react';
import api from '../api/client';

/**
 * useMutation — Custom hook cho POST/PUT/PATCH/DELETE
 * Không tự động gọi, phải gọi mutate() manually
 * 
 * @param {string} method - 'post' | 'put' | 'patch' | 'delete'
 * @param {object} options - { onSuccess, onError }
 * @returns {{ mutate, loading, error, data }}
 * 
 * Usage:
 *   const { mutate: createProduct, loading } = useMutation('post');
 *   await createProduct('/api/products', productData);
 * 
 *   const { mutate: deleteProduct } = useMutation('delete', {
 *     onSuccess: () => refetchProducts(),
 *   });
 *   await deleteProduct(`/api/products/${id}`);
 */
export function useMutation(method = 'post', options = {}) {
  const { onSuccess, onError } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const mutate = useCallback(async (endpoint, body) => {
    setLoading(true);
    setError(null);

    try {
      let res;
      switch (method) {
        case 'post':
          res = await api.post(endpoint, body);
          break;
        case 'put':
          res = await api.put(endpoint, body);
          break;
        case 'patch':
          res = await api.patch(endpoint, body);
          break;
        case 'delete':
          res = await api.delete(endpoint);
          break;
        default:
          throw new Error(`Unsupported method: ${method}`);
      }
      setData(res);
      onSuccess?.(res);
      return res;
    } catch (err) {
      setError(err);
      onError?.(err);
      throw err;
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [method]);

  return { mutate, loading, error, data };
}

export default useMutation;
