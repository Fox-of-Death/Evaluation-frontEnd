import axios from 'axios';

export const USE_MOCK = String(import.meta.env.VITE_USE_MOCK || '').toLowerCase() === 'true';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:3000/api').replace(/\/+$/, '');

let csrfTokenMemory = null;
let csrfPromise = null;

export const axiosClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export function clearCsrfToken() {
  csrfTokenMemory = null;
}

export async function ensureCsrfToken(forceRefresh = false) {
  if (!forceRefresh && csrfTokenMemory) {
    return csrfTokenMemory;
  }
  if (!csrfPromise) {
    csrfPromise = axios
      .get(`${BASE_URL}/csrf`, { withCredentials: true })
      .then((res) => {
        csrfTokenMemory = res.data?.csrfToken || null;
        return csrfTokenMemory;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

const SAFE_METHODS = new Set(['get', 'head', 'options']);

axiosClient.interceptors.request.use(async (config) => {
  const method = String(config.method || 'get').toLowerCase();
  if (!SAFE_METHODS.has(method)) {
    const token = await ensureCsrfToken(false);
    if (token) {
      config.headers = config.headers || {};
      config.headers['X-CSRF-Token'] = token;
    }
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const serverMessage = error.response?.data?.error || error.response?.data?.message;
    const originalConfig = error.config || {};

    // Retry once on CSRF mismatch
    if (
      status === 403 &&
      typeof serverMessage === 'string' &&
      serverMessage.includes('CSRF') &&
      !originalConfig._csrfRetried
    ) {
      originalConfig._csrfRetried = true;
      clearCsrfToken();
      const freshToken = await ensureCsrfToken(true);
      if (freshToken) {
        originalConfig.headers = originalConfig.headers || {};
        originalConfig.headers['X-CSRF-Token'] = freshToken;
      }
      return axiosClient(originalConfig);
    }

    if (status === 401) {
      const url = String(originalConfig.url || '');
      const isAuthCheck = url.includes('/me') || url.includes('/login');
      if (!isAuthCheck) {
        window.dispatchEvent(
          new CustomEvent('auth:unauthorized', {
            detail: { isStaff: url.startsWith('/staff') || url.startsWith('/admin') || url.startsWith('/reports') },
          })
        );
      }
      error.userMessage = serverMessage || 'กรุณาเข้าสู่ระบบใหม่อีกครั้ง';
    } else if (status === 403) {
      error.userMessage = serverMessage || 'คุณไม่มีสิทธิ์เข้าถึงส่วนนี้';
    } else if (status === 429) {
      error.userMessage =
        serverMessage || 'มีการส่งคำขอมากเกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง';
    } else if (status >= 500) {
      error.userMessage =
        'ระบบขัดข้องชั่วคราว ไม่สามารถดำเนินการได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง';
    } else if (!error.response) {
      error.userMessage =
        'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต';
    } else {
      error.userMessage = serverMessage || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';
    }

    return Promise.reject(error);
  }
);
