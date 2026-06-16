/**
 * Product API — Core Service (qua API Gateway)
 * Endpoints: /api/products/*
 */
import api from './client';

const PRODUCTS = import.meta.env.VITE_API_PRODUCTS_URL;

export const productApi = {
  /** Lấy danh sách sản phẩm (có phân trang, lọc) */
  getAll: (params) => api.get(PRODUCTS, params),

  /** Lấy chi tiết sản phẩm */
  getById: (id) => api.get(`${PRODUCTS}/${id}`),

  /** Tìm kiếm sản phẩm theo keyword */
  search: (keyword, params) => api.get(`${PRODUCTS}/search`, { keyword, ...params }),

  /** [ADMIN] Tạo sản phẩm mới */
  create: (productData) => api.post(PRODUCTS, productData),

  /** [ADMIN] Cập nhật sản phẩm */
  update: (id, productData) => api.put(`${PRODUCTS}/${id}`, productData),

  /** [ADMIN] Xóa sản phẩm */
  delete: (id) => api.delete(`${PRODUCTS}/${id}`),

  /** Lấy sản phẩm theo category */
  getByCategory: (categoryId, params) =>
    api.get(`${PRODUCTS}/category/${categoryId}`, params),

  /** Lấy sản phẩm nổi bật */
  getFeatured: () => api.get(`${PRODUCTS}/featured`),
};

export default productApi;
