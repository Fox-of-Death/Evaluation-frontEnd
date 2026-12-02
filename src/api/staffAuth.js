import { axiosClient, clearCsrfToken, USE_MOCK } from './axiosClient';
import { MOCK_STAFF_USERS } from './mockData';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:3000/api').replace(
  /\/+$/,
  ''
);

let mockStaffSession = null;

export function getStaffGoogleLoginUrl() {
  return `${API_BASE}/staff/google`;
}

export async function getStaffMe() {
  if (USE_MOCK) {
    if (!mockStaffSession) {
      const err = new Error('Unauthorized');
      err.response = { status: 401 };
      throw err;
    }
    return { user: { ...mockStaffSession } };
  }
  const { data } = await axiosClient.get('/staff/me');
  return data;
}

// ใช้เฉพาะโหมด Mock (VITE_USE_MOCK=true) สำหรับจำลองการเลือกบัญชี Google
export async function loginStaff({ email }) {
  if (!USE_MOCK) {
    window.location.assign(getStaffGoogleLoginUrl());
    return { redirecting: true };
  }
  const normalized = String(email || '').trim().toLowerCase();
  mockStaffSession =
    normalized.includes('director') || normalized.includes('head')
      ? { ...MOCK_STAFF_USERS.head }
      : { ...MOCK_STAFF_USERS.admin };
  return { ok: true, user: { ...mockStaffSession } };
}

export async function logoutStaff() {
  clearCsrfToken();
  if (USE_MOCK) {
    mockStaffSession = null;
    return { ok: true };
  }
  const { data } = await axiosClient.post('/staff/logout');
  return data;
}
