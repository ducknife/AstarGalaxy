/**
 * Voucher API — Core Service (qua API Gateway)
 */
import api from './client';

const VOUCHERS = import.meta.env.VITE_API_VOUCHERS_URL;
const USER_VOUCHERS = import.meta.env.VITE_API_USER_VOUCHERS_URL;

export const voucherApi = {
  /** Lấy danh sách voucher khả dụng */
  getAvailable: () => api.get(`${VOUCHERS}/available`),

  /** Lấy chi tiết voucher */
  getById: (id) => api.get(`${VOUCHERS}/${id}`),

  /** Claim voucher vào ví */
  claim: (voucherId) => api.post(`${USER_VOUCHERS}/claim/${voucherId}`),

  /** Lấy voucher đã claim của user */
  getMyVouchers: () => api.get(`${USER_VOUCHERS}/my-vouchers`),

  /** Áp dụng voucher vào đơn hàng */
  apply: (voucherCode, orderId) =>
    api.post(`${USER_VOUCHERS}/apply`, { voucherCode, orderId }),

  /** [ADMIN] Gán voucher cho nhóm user (theo username) */
  assign: (voucherId, usernames) =>
    api.post(`${USER_VOUCHERS}/assign`, { voucherId, usernames }),

  /** [ADMIN] CRUD voucher */
  getAll: (params) => api.get(VOUCHERS, params),
  create: (data) => api.post(VOUCHERS, data),
  update: (id, data) => api.put(`${VOUCHERS}/${id}`, data),
  delete: (id) => api.delete(`${VOUCHERS}/${id}`),
};

export default voucherApi;
