/**
 * Category API — Core Service (qua API Gateway)
 */
import api from './client';

const CATEGORIES = import.meta.env.VITE_API_CATEGORIES_URL;

export const categoryApi = {
  getAll: () => api.get(CATEGORIES),
  getById: (id) => api.get(`${CATEGORIES}/${id}`),
  create: (data) => api.post(CATEGORIES, data),
  update: (id, data) => api.put(`${CATEGORIES}/${id}`, data),
  delete: (id) => api.delete(`${CATEGORIES}/${id}`),
};

export default categoryApi;
