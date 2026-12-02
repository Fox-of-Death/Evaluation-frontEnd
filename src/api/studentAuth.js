import { axiosClient, clearCsrfToken, USE_MOCK } from './axiosClient';
import { MOCK_STUDENT } from './mockData';

let mockStudentLoggedIn = false;

export async function getStudentMe() {
  if (USE_MOCK) {
    if (!mockStudentLoggedIn) {
      const err = new Error('Unauthorized');
      err.response = { status: 401 };
      throw err;
    }
    return { student: { ...MOCK_STUDENT } };
  }
  const { data } = await axiosClient.get('/student/me');
  return data;
}

export async function loginStudent({ student_code, password, pdpa_consent }) {
  if (USE_MOCK) {
    if (!student_code?.trim() || !password) {
      const err = new Error('กรุณากรอกรหัสนักศึกษาและรหัสผ่าน');
      err.userMessage = 'กรุณากรอกรหัสนักศึกษาและรหัสผ่าน';
      throw err;
    }
    if (!pdpa_consent) {
      const err = new Error('กรุณายินยอมนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)');
      err.userMessage = 'กรุณายินยอมนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)';
      throw err;
    }
    mockStudentLoggedIn = true;
    return { ok: true, must_change_password: false, student: { ...MOCK_STUDENT } };
  }
  const { data } = await axiosClient.post('/student/login', {
    student_code,
    password,
    pdpa_consent,
  });
  return data;
}

export async function changeStudentPassword(payload) {
  if (USE_MOCK) {
    return { ok: true, message: 'ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว' };
  }
  const { data } = await axiosClient.post('/student/change-password', payload);
  return data;
}

export async function logoutStudent() {
  clearCsrfToken();
  if (USE_MOCK) {
    mockStudentLoggedIn = false;
    return { ok: true };
  }
  const { data } = await axiosClient.post('/student/logout');
  return data;
}
