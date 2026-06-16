/**
 * API Client - Base HTTP wrapper cho AstarGalaxy
 * Tất cả request đều đi qua API Gateway (VITE_API_BASE_URL)
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

/**
 * Lấy access token từ localStorage
 */
const getToken = () => localStorage.getItem('access_token');
const getRefreshToken = () => localStorage.getItem('refresh_token');

/**
 * Lưu tokens vào localStorage
 */
export const setTokens = (accessToken, refreshToken) => {
  if (accessToken) localStorage.setItem('access_token', accessToken);
  if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
};

/**
 * Xóa tokens (logout)
 */
export const clearTokens = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const apiClient = async (endpoint, options = {}) => {
  const token = getToken();

  // FormData (upload) phải để browser tự set Content-Type kèm boundary — KHÔNG ép application/json
  const isFormData = options.body instanceof FormData;

  const config = {
    ...options,
    credentials: 'true' === import.meta.env.VITE_USE_MOCK ? 'omit' : 'include', // Include HttpOnly cookies
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  };

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  let response = await fetch(`${BASE_URL}${endpoint}`, config);

  // Chỉ auto-refresh khi còn refresh_token trong localStorage. Sau logout localStorage đã bị xoá
  // nên KHÔNG tự đăng nhập lại bằng cookie còn sót (JWT stateless không vô hiệu hoá phía server).
  if (response.status === 401 && getRefreshToken() && !endpoint.includes('/api/auth/login') && !endpoint.includes('/api/auth/refresh')) {
    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const refreshBody = getRefreshToken() ? { refreshToken: getRefreshToken() } : {};
        const refreshResponse = await fetch(`${BASE_URL}/api/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(refreshBody),
          credentials: 'true' === import.meta.env.VITE_USE_MOCK ? 'omit' : 'include',
        });
        
        if (refreshResponse.ok) {
          const result = await refreshResponse.json();
          const newAccessToken = result.data.accessToken;
          const newRefreshToken = result.data.refreshToken;
          setTokens(newAccessToken, newRefreshToken);
          onRefreshed(newAccessToken);
          isRefreshing = false;
          
          // Retry original request
          config.headers['Authorization'] = `Bearer ${newAccessToken}`;
          response = await fetch(`${BASE_URL}${endpoint}`, config);
        } else {
          isRefreshing = false;
          clearTokens();
          throw new ApiError(401, 'Session expired');
        }
      } catch (e) {
        isRefreshing = false;
        clearTokens();
        throw new ApiError(401, 'Unauthorized');
      }
    } else {
      // Wait for the refresh to complete
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh(async (newToken) => {
          config.headers['Authorization'] = `Bearer ${newToken}`;
          try {
            const res = await fetch(`${BASE_URL}${endpoint}`, config);
            if (!res.ok) {
              const errBody = await res.text();
              return reject(new ApiError(res.status, errBody));
            }
            if (res.status === 204) return resolve(null);
            resolve(res.json());
          } catch (err) {
            reject(err);
          }
        });
      });
    }
  }

  if (!response.ok) {
    const errorBody = await response.text();
    throw new ApiError(response.status, errorBody);
  }

  // 204 No Content
  if (response.status === 204) return null;

  return response.json();
};

/**
 * Custom API Error
 */
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// ============ HTTP Method Shortcuts ============

export const api = {
  get: (endpoint, params) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return apiClient(`${endpoint}${query}`);
  },
  post: (endpoint, body) =>
    apiClient(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body) =>
    apiClient(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (endpoint, body) =>
    apiClient(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (endpoint) =>
    apiClient(endpoint, { method: 'DELETE' }),

  // Upload file (FormData - no Content-Type header, browser sets boundary)
  upload: (endpoint, formData) =>
    apiClient(endpoint, {
      method: 'POST',
      body: formData,
      headers: {}, // override Content-Type
    }),
};

export default api;
