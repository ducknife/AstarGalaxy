/**
 * AI Chatbot API — AI Chatbot Service (qua API Gateway)
 * Endpoints: /api/chatbot/*
 */
import api from './client';

const CHATBOT = import.meta.env.VITE_API_CHATBOT_URL;

export const chatbotApi = {
  /**
   * Gửi tin nhắn cho AI chatbot
   * @param {{ sessionId, message }} chatData
   * @returns {{ reply, products?: [], sessionId }}
   */
  sendMessage: (chatData) => api.post(`${CHATBOT}/message`, chatData),

  /** Tạo phiên chat mới */
  createSession: (data) => api.post(`${CHATBOT}/sessions`, data),

  /** Lấy lịch sử chat của session */
  getHistory: (sessionId) => api.get(`${CHATBOT}/sessions/${sessionId}/messages`),

  /** Lấy danh sách sessions của user */
  getSessions: (userId) => api.get(`${CHATBOT}/sessions`, userId ? { userId } : null),

  /** Xóa session */
  deleteSession: (sessionId) => api.delete(`${CHATBOT}/sessions/${sessionId}`),
};

export default chatbotApi;
