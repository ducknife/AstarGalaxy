/**
 * Payment API — Payment Service (qua API Gateway)
 * Endpoints: /api/payments/*
 */
import api from './client';

const PAYMENTS = import.meta.env.VITE_API_PAYMENTS_URL;

export const paymentApi = {
  /**
   * Tạo payment session (redirect đến cổng thanh toán)
   * @param {{ orderId, amount, method: 'VNPAY'|'STRIPE' }} paymentData
   * @returns {{ paymentUrl, paymentId }}
   */
  createPayment: (paymentData) => api.post(PAYMENTS, paymentData),

  /** Xác nhận payment callback (sau khi redirect về từ VNPay/Stripe) */
  confirmPayment: (params) => api.get(`${PAYMENTS}/callback`, params),

  /** Lấy lịch sử thanh toán của user */
  getMyPayments: (params) => api.get(`${PAYMENTS}/my-payments`, params),

  /** Lấy chi tiết payment */
  getById: (id) => api.get(`${PAYMENTS}/${id}`),

  /** Yêu cầu hoàn tiền */
  requestRefund: (paymentId, reason) =>
    api.post(`${PAYMENTS}/${paymentId}/refund`, { reason }),

  /** [ADMIN] Lấy tất cả payments */
  getAll: (params) => api.get(PAYMENTS, params),
};

export default paymentApi;
