/**
 * Notification API — Notification Service (qua API Gateway)
 * Endpoints: /api/notifications/*
 */
import api from './client';

const NOTIFICATIONS = import.meta.env.VITE_API_NOTIFICATIONS_URL;

export const notificationApi = {
  /** Lấy danh sách in-app notifications của user */
  getAll: (userId) => api.get(NOTIFICATIONS, { userId }),

  /** Lấy số notification chưa đọc */
  getUnreadCount: (userId) => api.get(`${NOTIFICATIONS}/unread-count`, { userId }),

  /** Đánh dấu notification là đã đọc */
  markAsRead: (id) => api.put(`${NOTIFICATIONS}/${id}/read`),

  /** Đánh dấu tất cả là đã đọc */
  markAllAsRead: (userId) => api.put(`${NOTIFICATIONS}/read-all?userId=${encodeURIComponent(userId)}`),

  /** Xóa notification */
  delete: (id) => api.delete(`${NOTIFICATIONS}/${id}`),
};

export default notificationApi;
