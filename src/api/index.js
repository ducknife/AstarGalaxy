/**
 * AstarGalaxy API Layer — Barrel Export
 *
 * Usage:
 *   import { authApi, productApi, chatbotApi } from '@/api';
 *   const products = await productApi.getAll({ page: 1, size: 10 });
 */

export { default as api } from './client';
export { default as authApi } from './authApi';
export { default as userApi } from './userApi';
export { default as productApi } from './productApi';
export { default as categoryApi } from './categoryApi';
export { default as orderApi } from './orderApi';
export { default as reviewApi } from './reviewApi';
export { default as voucherApi } from './voucherApi';
export { default as paymentApi } from './paymentApi';
export { default as notificationApi } from './notificationApi';
export { default as chatbotApi } from './chatbotApi';
export { default as mediaApi } from './mediaApi';
