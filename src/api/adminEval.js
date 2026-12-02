import { axiosClient, USE_MOCK } from './axiosClient';
import { MOCK_ASPECTS } from './mockData';

// Stateful in-memory mock store for Admin management
let mockAdminAspects = MOCK_ASPECTS.map((a) => ({
  ...a,
  is_active: 1,
  answer_count: a.questions.length * 42,
  questions: a.questions.map((q) => ({
    ...q,
    description: q.description || '',
    is_active: 1,
    answer_count: 42,
  })),
}));

let mockNextAspectId = 10;
let mockNextQuestionId = 500;

let mockYears = [
  { id: 12, year: '2569', semester: '1', name: 'ภาคเรียนที่ 1 ปีการศึกษา 2569', is_current: 1 },
  { id: 11, year: '2568', semester: '2', name: 'ภาคเรียนที่ 2 ปีการศึกษา 2568', is_current: 0 },
  { id: 10, year: '2568', semester: '1', name: 'ภาคเรียนที่ 1 ปีการศึกษา 2568', is_current: 0 },
];

let mockSettings = {
  student_evaluation_enabled: '1',
  student_evaluation_year_id: '12',
  student_grade_notice_enabled: '1',
  student_grade_release_date: '25 ธันวาคม 2569',
};

function delay(ms = 180) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function getAdminQuestions() {
  if (USE_MOCK) {
    await delay();
    return {
      aspects: mockAdminAspects.map((a) => ({
        ...a,
        questions: a.questions.map((q) => ({ ...q })),
      })),
    };
  }
  const { data } = await axiosClient.get('/admin/questions');
  return data;
}

export async function createAdminAspect({ name }) {
  if (USE_MOCK) {
    await delay();
    const id = mockNextAspectId++;
    mockAdminAspects.push({
      id,
      name: name.trim(),
      description: '',
      sort_order: mockAdminAspects.length + 1,
      is_active: 1,
      answer_count: 0,
      questions: [],
    });
    return { ok: true, id };
  }
  const { data } = await axiosClient.post('/admin/aspects', { name });
  return data;
}

export async function updateAdminAspect(id, payload) {
  if (USE_MOCK) {
    await delay();
    mockAdminAspects = mockAdminAspects.map((a) => {
      if (a.id !== Number(id)) return a;
      return {
        ...a,
        name: payload.name !== undefined ? payload.name.trim() : a.name,
        is_active:
          payload.is_active !== undefined ? (payload.is_active ? 1 : 0) : a.is_active,
      };
    });
    return { ok: true };
  }
  const { data } = await axiosClient.patch(`/admin/aspects/${id}`, payload);
  return data;
}

export async function deleteAdminAspect(id) {
  if (USE_MOCK) {
    await delay();
    const target = mockAdminAspects.find((a) => a.id === Number(id));
    if (target && target.answer_count > 0) {
      const err = new Error('ด้านนี้มีคำตอบของผู้เรียนอยู่แล้ว ลบไม่ได้ — ให้ปิดใช้งานแทน');
      err.userMessage = err.message;
      throw err;
    }
    mockAdminAspects = mockAdminAspects.filter((a) => a.id !== Number(id));
    return { ok: true };
  }
  const { data } = await axiosClient.delete(`/admin/aspects/${id}`);
  return data;
}

export async function createAdminQuestion({ aspect_id, text, description = '' }) {
  if (USE_MOCK) {
    await delay();
    const qid = mockNextQuestionId++;
    mockAdminAspects = mockAdminAspects.map((a) => {
      if (a.id !== Number(aspect_id)) return a;
      return {
        ...a,
        questions: [
          ...a.questions,
          {
            id: qid,
            aspect_id: Number(aspect_id),
            text: text.trim(),
            description: description.trim(),
            sort_order: a.questions.length + 1,
            is_active: 1,
            answer_count: 0,
          },
        ],
      };
    });
    return { ok: true, id: qid };
  }
  const { data } = await axiosClient.post('/admin/questions', {
    aspect_id,
    text,
    description,
  });
  return data;
}

export async function updateAdminQuestion(id, payload) {
  if (USE_MOCK) {
    await delay();
    mockAdminAspects = mockAdminAspects.map((a) => ({
      ...a,
      questions: a.questions.map((q) => {
        if (q.id !== Number(id)) return q;
        return {
          ...q,
          text: payload.text !== undefined ? payload.text.trim() : q.text,
          description:
            payload.description !== undefined
              ? payload.description.trim()
              : q.description,
          is_active:
            payload.is_active !== undefined ? (payload.is_active ? 1 : 0) : q.is_active,
        };
      }),
    }));
    return { ok: true };
  }
  const { data } = await axiosClient.patch(`/admin/questions/${id}`, payload);
  return data;
}

export async function deleteAdminQuestion(id) {
  if (USE_MOCK) {
    await delay();
    for (const a of mockAdminAspects) {
      const q = a.questions.find((item) => item.id === Number(id));
      if (q && q.answer_count > 0) {
        const err = new Error('ข้อคำถามนี้มีคำตอบของผู้เรียนอยู่แล้ว ลบไม่ได้ — ให้ปิดใช้งานแทน');
        err.userMessage = err.message;
        throw err;
      }
    }
    mockAdminAspects = mockAdminAspects.map((a) => ({
      ...a,
      questions: a.questions.filter((q) => q.id !== Number(id)),
    }));
    return { ok: true };
  }
  const { data } = await axiosClient.delete(`/admin/questions/${id}`);
  return data;
}

export async function getAdminSettings() {
  if (USE_MOCK) {
    await delay();
    return {
      years: mockYears.map((y) => ({ ...y })),
      settings: { ...mockSettings },
    };
  }
  const { data } = await axiosClient.get('/admin/settings');
  return data;
}

export async function saveAdminSettings(payload) {
  if (USE_MOCK) {
    await delay();
    mockSettings = {
      student_evaluation_enabled: payload.student_evaluation_enabled ? '1' : '0',
      student_evaluation_year_id: String(payload.student_evaluation_year_id || 0),
      student_grade_notice_enabled: payload.student_grade_notice_enabled ? '1' : '0',
      student_grade_release_date: payload.student_grade_release_date || '',
    };
    return { ok: true };
  }
  const { data } = await axiosClient.post('/admin/settings', payload);
  return data;
}

export async function getAdminResults(params = {}) {
  if (USE_MOCK) {
    await delay();
    const { getEvalReport } = await import('./reportEval');
    const report = await getEvalReport(params);
    return {
      ...report,
      rows: (report.rows || []).map((r) => ({
        ...r,
        n_extra: 0,
        n_mismatch: 0,
      })),
    };
  }
  const { data } = await axiosClient.get('/admin/results', { params });
  return data;
}

export async function getAdminResultDetail(teacherId, subjectCode, yearId) {
  if (USE_MOCK) {
    await delay(160);
    const { getEvalReportDetail } = await import('./reportEval');
    const detail = await getEvalReportDetail(teacherId, subjectCode, yearId);
    return {
      ...detail,
      responses: [
        {
          id: 9001,
          student_code: '67201010042',
          student_name: 'นายธนภัทร วงศ์สุวรรณ',
          student_class_text: 'ปวช. 2/1 · เทคโนโลยีสารสนเทศ',
          avg_score: detail.avg_score,
          is_extra: false,
          is_mismatch: false,
          mismatch_note: '',
          comment: detail.comments?.[0] || '',
          submitted_at: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: 9002,
          student_code: '67201010018',
          student_name: 'นางสาวพิมพ์ชนก แก้วมณี',
          student_class_text: 'ปวช. 2/1 · เทคโนโลยีสารสนเทศ',
          avg_score: Number(Math.max(1, detail.avg_score - 0.12).toFixed(2)),
          is_extra: false,
          is_mismatch: false,
          mismatch_note: '',
          comment: detail.comments?.[1] || '',
          submitted_at: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
      ],
    };
  }
  const { data } = await axiosClient.get(
    `/admin/results/${teacherId}/${encodeURIComponent(subjectCode)}`,
    { params: yearId ? { year_id: yearId } : undefined }
  );
  return data;
}

export async function resetAdminResults(payload) {
  if (USE_MOCK) {
    await delay(250);
    return { ok: true, deleted: payload.scope === 'all' ? 385 : 42 };
  }
  const { data } = await axiosClient.post('/admin/results/reset', payload);
  return data;
}
