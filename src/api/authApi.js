/**
 * Auth API — Core Service (qua API Gateway)
 * Endpoints: /api/auth/*
 */
import api, { setTokens, clearTokens } from './client';

const AUTH = import.meta.env.VITE_API_AUTH_URL;

export const authApi = {
  /**
   * Đăng nhập
   * @param {string} username
   * @param {string} password
   * @returns {{ accessToken, refreshToken, user }}
   */
  login: async (username, password) => {
    const res = await api.post(`${AUTH}/login`, { username, password });
    if (res.data) {
      setTokens(res.data.accessToken, res.data.refreshToken);
    }
    return res;
  },

  /**
   * Đăng ký tài khoản mới
   * @param {{ username, email, password, fullName }} userData
   */
  register: async (userData) => {
    const res = await api.post(`${AUTH}/register`, userData);
    if (res.data) {
      setTokens(res.data.accessToken, res.data.refreshToken);
    }
    return res;
  },

  /**
   * Đăng xuất
   */
  logout: () => {
    clearTokens();
    window.location.href = '/login';
  },

  /**
   * Lấy thông tin user hiện tại (từ JWT)
   */
  me: () => api.get(`${AUTH}/me`),
};

export default authApi;
