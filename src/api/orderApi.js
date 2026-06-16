/**
 * Order API — Core Service (qua API Gateway)
 * Endpoints: /api/orders/*
 */
import api from './client';

const ORDERS = import.meta.env.VITE_API_ORDERS_URL;

export const orderApi = {
  /** Lấy danh sách đơn hàng của user hiện tại */
  getMyOrders: (params) => api.get(`${ORDERS}/my-orders`, params),

  /** Lấy chi tiết đơn hàng */
  getById: (id) => api.get(`${ORDERS}/${id}`),

  /** Tạo đơn hàng mới (từ cart) */
  create: (orderData) => api.post(ORDERS, orderData),

  /** Hủy đơn hàng */
  cancel: (id) => api.put(`${ORDERS}/${id}/cancel`),

  /** [ADMIN] Lấy tất cả đơn hàng */
  getAll: (params) => api.get(ORDERS, params),

  /** [ADMIN] Cập nhật trạng thái đơn hàng */
  updateStatus: (id, status) => api.put(`${ORDERS}/${id}/status`, { status }),
};

export default orderApi;
