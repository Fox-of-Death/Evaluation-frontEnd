import { axiosClient, USE_MOCK } from './axiosClient';
import {
  getMockEvalForm,
  getMockEvalHistory,
  getMockEvalHome,
  saveMockEval,
} from './mockData';

export function encodeEvalId(teacherId, subjectCode) {
  return `${teacherId}__${encodeURIComponent(subjectCode)}`;
}

export function decodeEvalId(idParam) {
  if (!idParam || typeof idParam !== 'string') return { teacherId: 0, subjectCode: '' };
  const idx = idParam.indexOf('__');
  if (idx === -1) return { teacherId: Number(idParam) || 0, subjectCode: '' };
  const teacherId = Number(idParam.slice(0, idx)) || 0;
  let subjectCode = '';
  try {
    subjectCode = decodeURIComponent(idParam.slice(idx + 2));
  } catch {
    subjectCode = idParam.slice(idx + 2);
  }
  return { teacherId, subjectCode };
}

function delay(ms = 220) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getStudentEvalHome() {
  if (USE_MOCK) {
    await delay(200);
    return getMockEvalHome();
  }
  const { data } = await axiosClient.get('/student/evaluation');
  return data;
}

const MOCK_EXTRA_CHOICES = [
  {
    teacher_id: 215,
    teacher_name: 'นายวรพล ศรีสุวรรณ',
    subject_code: '20204-2109',
    subject_name: 'การพัฒนาแอปพลิเคชันบนอุปกรณ์เคลื่อนที่',
    mismatch: { bad: false, note: '', class_text: '' },
  },
  {
    teacher_id: 216,
    teacher_name: 'นางสาวชลธิชา ปัญญาดี',
    subject_code: '20202-2104',
    subject_name: 'การตลาดดิจิทัลและพาณิชย์อิเล็กทรอนิกส์',
    mismatch: { bad: false, note: '', class_text: '' },
  },
  {
    teacher_id: 217,
    teacher_name: 'นายสุรศักดิ์ วงศ์เจริญ',
    subject_code: '20104-2106',
    subject_name: 'การควบคุมมอเตอร์ไฟฟ้าและระบบอัตโนมัติ',
    mismatch: { bad: true, note: 'รายวิชานี้เปิดสอนต่างแผนกวิชา', class_text: 'ปวช. 2 ช่างไฟฟ้ากำลัง' },
  },
];

export async function getStudentEvalAddChoices(query = '') {
  if (USE_MOCK) {
    await delay(150);
    const q = String(query || '').trim().toLowerCase();
    const choices = MOCK_EXTRA_CHOICES.filter(
      (c) =>
        !q ||
        c.subject_code.toLowerCase().includes(q) ||
        c.subject_name.toLowerCase().includes(q) ||
        c.teacher_name.toLowerCase().includes(q)
    );
    return { year: getMockEvalHome().year, choices };
  }
  const { data } = await axiosClient.get('/student/evaluation/add', {
    params: query ? { q: query } : undefined,
  });
  return data;
}

export async function getStudentEvalForm(teacherId, subjectCode) {
  if (USE_MOCK) {
    await delay(180);
    return getMockEvalForm(teacherId, subjectCode);
  }
  const { data } = await axiosClient.get('/student/evaluation/form', {
    params: { t: teacherId, s: subjectCode },
  });
  return data;
}

export async function saveStudentEval(payload) {
  if (USE_MOCK) {
    await delay(260);
    return saveMockEval(payload);
  }
  const { data } = await axiosClient.post('/student/evaluation/save', payload);
  return data;
}

export async function getStudentEvalHistory() {
  if (USE_MOCK) {
    await delay(200);
    return getMockEvalHistory();
  }
  // Backend uses GET /student/evaluation for current submitted list;
  // map submitted matched + extras into unified history format.
  const { data } = await axiosClient.get('/student/evaluation');
  const year = data?.year || {};
  const yearLabel =
    year.label ||
    (year.semester && year.academic_year
      ? `ภาคเรียนที่ ${year.semester} ปีการศึกษา ${year.academic_year}`
      : year.name || '-');

  const submittedMatched = (data?.matched || []).filter((m) => Boolean(m.done));
  const submittedExtras = (data?.extras || []).filter((m) => Boolean(m.done));
  const items = [...submittedMatched, ...submittedExtras].map((item) => ({
    id: item.done?.id || `${item.teacher_id}-${item.subject_code}`,
    teacher_id: item.teacher_id,
    teacher_name: item.teacher_name || '-',
    dept_name: item.dept_name || '-',
    subject_code: item.subject_code || '-',
    subject_name: item.subject_name || '-',
    academic_year: String(year.academic_year || year.year || '-'),
    semester: String(year.semester || year.term || '-'),
    term_label: yearLabel,
    avg_score: item.done?.avg_score ?? item.done?.score ?? null,
    submitted_at: item.done?.submitted_at || item.done?.created_at || null,
  }));

  return { items, aspects: null };
}
