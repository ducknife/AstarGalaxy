/**
 * Review API — Core Service (qua API Gateway)
 */
import api from './client';

const REVIEWS = import.meta.env.VITE_API_REVIEWS_URL;

export const reviewApi = {
  /** Lấy reviews của sản phẩm */
  getByProduct: (productId, params) =>
    api.get(`${REVIEWS}/product/${productId}`, params),

  /** Tạo review mới */
  create: (reviewData) => api.post(REVIEWS, reviewData),

  /** Cập nhật review */
  update: (id, data) => api.put(`${REVIEWS}/${id}`, data),

  /** Xóa review */
  delete: (id) => api.delete(`${REVIEWS}/${id}`),

  /** [ADMIN] Lấy tất cả reviews */
  getAll: (params) => api.get(REVIEWS, params),
};

export default reviewApi;
