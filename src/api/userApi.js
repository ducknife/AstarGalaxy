/**
 * User API — Core Service (qua API Gateway)
 * Endpoints: /api/users/*
 */
import api from './client';

const USERS = import.meta.env.VITE_API_USERS_URL;

export const userApi = {
  /** Lấy profile user hiện tại */
  getProfile: () => api.get(`${USERS}/profile`),

  /** Cập nhật profile */
  updateProfile: (data) => api.put(`${USERS}/profile`, data),

  /** Đổi mật khẩu */
  changePassword: (currentPassword, newPassword) =>
    api.post(`${USERS}/change-password`, { currentPassword, newPassword }),

  /** Upload avatar */
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.upload(`${USERS}/avatar`, formData);
  },

  /** Lấy danh sách địa chỉ */
  getAddresses: () => api.get(`${USERS}/addresses`),

  /** Thêm địa chỉ mới */
  addAddress: (address) => api.post(`${USERS}/addresses`, address),

  /** Cập nhật địa chỉ */
  updateAddress: (id, address) => api.put(`${USERS}/addresses/${id}`, address),

  /** Xóa địa chỉ */
  deleteAddress: (id) => api.delete(`${USERS}/addresses/${id}`),

  /** Lấy wishlist */
  getWishlist: () => api.get(`${USERS}/wishlist`),

  /** Thêm/xóa sản phẩm vào wishlist */
  toggleWishlist: (productId) => api.post(`${USERS}/wishlist/${productId}`),

  /** [ADMIN] Lấy tất cả users */
  getAll: (params) => api.get(USERS, params),

  /** [ADMIN] Cập nhật role user */
  updateRole: (id, role) => api.put(`${USERS}/${id}/role`, { role }),

  /** [ADMIN] Xóa user */
  delete: (id) => api.delete(`${USERS}/${id}`),
};

export default userApi;
