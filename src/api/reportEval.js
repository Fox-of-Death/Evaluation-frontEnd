import { axiosClient, USE_MOCK } from './axiosClient';
import { MOCK_ASPECTS } from './mockData';

const MOCK_DEPARTMENTS = [
  { id: 1, name: 'แผนกวิชาเทคโนโลยีสารสนเทศ' },
  { id: 2, name: 'แผนกวิชาช่างไฟฟ้ากำลัง' },
  { id: 3, name: 'แผนกวิชาช่างยนต์' },
  { id: 4, name: 'แผนกวิชาการบัญชี' },
  { id: 5, name: 'แผนกวิชาการตลาด' },
  { id: 6, name: 'แผนกวิชาสามัญสัมพันธ์' },
  { id: 7, name: 'แผนกวิชาคอมพิวเตอร์ธุรกิจ' },
];

// 4 ภาคเรียนเรียงตามเวลา (เก่า → ใหม่) สำหรับกราฟเส้นแนวโน้ม
const MOCK_REPORT_YEARS = [
  { id: 12, year: '2569', semester: '1', short: '1/2569', name: 'ภาคเรียนที่ 1 ปีการศึกษา 2569' },
  { id: 11, year: '2568', semester: '2', short: '2/2568', name: 'ภาคเรียนที่ 2 ปีการศึกษา 2568' },
  { id: 10, year: '2568', semester: '1', short: '1/2568', name: 'ภาคเรียนที่ 1 ปีการศึกษา 2568' },
  { id: 9, year: '2567', semester: '2', short: '2/2567', name: 'ภาคเรียนที่ 2 ปีการศึกษา 2567' },
];

const TERM_DELTAS = {
  9: -0.28,
  10: -0.18,
  11: -0.09,
  12: 0,
};

const MOCK_REPORT_ROWS = [
  {
    teacher_id: 209,
    teacher_name: 'นายเกรียงไกร พงศ์พิพัฒน์',
    dept_id: 7,
    dept_name: 'แผนกวิชาคอมพิวเตอร์ธุรกิจ',
    subject_code: '20204-2103',
    subject_name: 'การพัฒนาเว็บแอปพลิเคชัน',
    n_students: 46,
    expected_students: 50,
    is_thin: false,
    avg_score: 4.84,
    aspect_scores: [4.88, 4.79, 4.91, 4.78],
    last_at: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    teacher_id: 203,
    teacher_name: 'นายวิชัย ศรีสวัสดิ์',
    dept_id: 2,
    dept_name: 'แผนกวิชาช่างไฟฟ้ากำลัง',
    subject_code: '20104-2001',
    subject_name: 'งานไฟฟ้าและอิเล็กทรอนิกส์เบื้องต้น',
    n_students: 42,
    expected_students: 48,
    is_thin: false,
    avg_score: 4.72,
    aspect_scores: [4.76, 4.65, 4.8, 4.67],
    last_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    teacher_id: 201,
    teacher_name: 'นายสมชาย รัตนพงษ์',
    dept_id: 1,
    dept_name: 'แผนกวิชาเทคโนโลยีสารสนเทศ',
    subject_code: '20204-2001',
    subject_name: 'การเขียนโปรแกรมคอมพิวเตอร์เบื้องต้น',
    n_students: 44,
    expected_students: 50,
    is_thin: false,
    avg_score: 4.66,
    aspect_scores: [4.72, 4.58, 4.74, 4.6],
    last_at: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    teacher_id: 202,
    teacher_name: 'นางสุภาพร จันทร์เพ็ญ',
    dept_id: 1,
    dept_name: 'แผนกวิชาเทคโนโลยีสารสนเทศ',
    subject_code: '20204-2004',
    subject_name: 'ระบบฐานข้อมูลเบื้องต้น',
    n_students: 41,
    expected_students: 50,
    is_thin: false,
    avg_score: 4.58,
    aspect_scores: [4.62, 4.54, 4.68, 4.48],
    last_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    teacher_id: 205,
    teacher_name: 'นางสาวนันทนา อินทร์แก้ว',
    dept_id: 4,
    dept_name: 'แผนกวิชาการบัญชี',
    subject_code: '20201-2001',
    subject_name: 'การบัญชีเบื้องต้น',
    n_students: 39,
    expected_students: 45,
    is_thin: false,
    avg_score: 4.53,
    aspect_scores: [4.55, 4.49, 4.64, 4.44],
    last_at: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    teacher_id: 206,
    teacher_name: 'นางสาวปิยะนุช ธรรมรักษ์',
    dept_id: 5,
    dept_name: 'แผนกวิชาการตลาด',
    subject_code: '20202-2001',
    subject_name: 'หลักการตลาด',
    n_students: 38,
    expected_students: 45,
    is_thin: false,
    avg_score: 4.47,
    aspect_scores: [4.5, 4.42, 4.56, 4.4],
    last_at: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    teacher_id: 208,
    teacher_name: 'นางอรุณี บุญเลิศ',
    dept_id: 6,
    dept_name: 'แผนกวิชาสามัญสัมพันธ์',
    subject_code: '20000-1401',
    subject_name: 'คณิตศาสตร์พื้นฐานอาชีพ',
    n_students: 52,
    expected_students: 60,
    is_thin: false,
    avg_score: 4.42,
    aspect_scores: [4.45, 4.38, 4.52, 4.33],
    last_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    teacher_id: 207,
    teacher_name: 'นายประเสริฐ มั่งมี',
    dept_id: 6,
    dept_name: 'แผนกวิชาสามัญสัมพันธ์',
    subject_code: '20000-1201',
    subject_name: 'ภาษาอังกฤษในชีวิตจริง',
    n_students: 48,
    expected_students: 55,
    is_thin: false,
    avg_score: 4.36,
    aspect_scores: [4.38, 4.3, 4.46, 4.3],
    last_at: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    teacher_id: 204,
    teacher_name: 'นายณัฐพงษ์ กิตติคุณ',
    dept_id: 3,
    dept_name: 'แผนกวิชาช่างยนต์',
    subject_code: '20101-2002',
    subject_name: 'งานเครื่องยนต์แก๊สโซลีน',
    n_students: 35,
    expected_students: 44,
    is_thin: false,
    avg_score: 4.28,
    aspect_scores: [4.32, 4.18, 4.4, 4.22],
    last_at: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
];

const MOCK_COMMENTS = [
  {
    teacher_id: 209,
    teacher_name: 'นายเกรียงไกร พงศ์พิพัฒน์',
    dept_name: 'แผนกวิชาคอมพิวเตอร์ธุรกิจ',
    subject_code: '20204-2103',
    subject_name: 'การพัฒนาเว็บแอปพลิเคชัน',
    comment: 'อาจารย์สอนทันสมัย มีตัวอย่างโค้ดและให้คำปรึกษาโครงงานอย่างใกล้ชิดมากครับ',
  },
  {
    teacher_id: 209,
    teacher_name: 'นายเกรียงไกร พงศ์พิพัฒน์',
    dept_name: 'แผนกวิชาคอมพิวเตอร์ธุรกิจ',
    subject_code: '20204-2103',
    subject_name: 'การพัฒนาเว็บแอปพลิเคชัน',
    comment: 'สื่อการสอนชัดเจน เข้าใจง่าย สามารถนำไปต่อยอดทำโปรเจกต์จริงได้',
  },
  {
    teacher_id: 203,
    teacher_name: 'นายวิชัย ศรีสวัสดิ์',
    dept_name: 'แผนกวิชาช่างไฟฟ้ากำลัง',
    subject_code: '20104-2001',
    subject_name: 'งานไฟฟ้าและอิเล็กทรอนิกส์เบื้องต้น',
    comment: 'อาจารย์เน้นเรื่องความปลอดภัยในห้องปฏิบัติการดีมาก อธิบายขั้นตอนละเอียดครับ',
  },
  {
    teacher_id: 201,
    teacher_name: 'นายสมชาย รัตนพงษ์',
    dept_name: 'แผนกวิชาเทคโนโลยีสารสนเทศ',
    subject_code: '20204-2001',
    subject_name: 'การเขียนโปรแกรมคอมพิวเตอร์เบื้องต้น',
    comment: 'สอนเป็นลำดับขั้น เข้าใจง่ายสำหรับคนที่ไม่มีพื้นฐานการเขียนโปรแกรมมาก่อน',
  },
  {
    teacher_id: 205,
    teacher_name: 'นางสาวนันทนา อินทร์แก้ว',
    dept_name: 'แผนกวิชาการบัญชี',
    subject_code: '20201-2001',
    subject_name: 'การบัญชีเบื้องต้น',
    comment: 'เอกสารประกอบการสอนและโจทย์ฝึกหัดชัดเจนดี อยากให้เพิ่มตัวอย่างการปิดบัญชีอีกเล็กน้อยครับ',
  },
  {
    teacher_id: 207,
    teacher_name: 'นายประเสริฐ มั่งมี',
    dept_name: 'แผนกวิชาสามัญสัมพันธ์',
    subject_code: '20000-1201',
    subject_name: 'ภาษาอังกฤษในชีวิตจริง',
    comment: 'บรรยากาศในห้องเรียนสนุกและเป็นกันเอง ช่วยให้กล้าฝึกพูดภาษาอังกฤษมากขึ้น',
  },
];

// ข้อมูลจำนวนผู้ตอบและอัตราการตอบสะสมรายวัน 10 วันล่าสุดในรอบปัจจุบัน
function buildMockDailyResponses() {
  const counts = [28, 42, 55, 49, 38, 22, 31, 46, 40, 34];
  const totalExpected = 447;
  let cumulative = 0;
  return counts.map((cnt, idx) => {
    cumulative += cnt;
    const d = new Date(Date.now() - (counts.length - 1 - idx) * 86400000);
    const label = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short' }).format(d);
    return {
      date_label: label,
      daily_count: cnt,
      cumulative_rate: Number(Math.min(100, (cumulative * 100) / totalExpected).toFixed(1)),
    };
  });
}

function clampScore(val) {
  return Number(Math.max(1, Math.min(5, val)).toFixed(2));
}

function buildMockTrends() {
  // เรียงจากภาคเรียนเก่า → ใหม่
  const chronoYears = [...MOCK_REPORT_YEARS].reverse();

  // แนวโน้มรายแผนกวิชา
  const department_trends = chronoYears.map((y) => {
    const delta = TERM_DELTAS[y.id] || 0;
    const point = { term: y.short, term_name: y.name };
    for (const dept of MOCK_DEPARTMENTS) {
      const deptRows = MOCK_REPORT_ROWS.filter((r) => r.dept_id === dept.id);
      const jitter = ((dept.id * 7 + y.id * 3) % 5 - 2) * 0.03;
      const avg = deptRows.length
        ? deptRows.reduce((s, r) => s + r.avg_score, 0) / deptRows.length
        : 4.2;
      point[`dept_${dept.id}`] = clampScore(avg + delta + jitter);
    }
    return point;
  });

  // แนวโน้มรายครู (คะแนนรวม + รายด้าน + ค่าเฉลี่ยแผนก)
  const teacher_trends = {};
  for (const row of MOCK_REPORT_ROWS) {
    teacher_trends[row.teacher_id] = chronoYears.map((y) => {
      const delta = TERM_DELTAS[y.id] || 0;
      const jitter = ((row.teacher_id + y.id * 5) % 5 - 2) * 0.025;
      const deptPoint = department_trends.find((d) => d.term === y.short);
      return {
        term: y.short,
        term_name: y.name,
        overall: clampScore(row.avg_score + delta + jitter),
        aspect_1: clampScore(row.aspect_scores[0] + delta + jitter * 0.8),
        aspect_2: clampScore(row.aspect_scores[1] + delta - jitter * 0.6),
        aspect_3: clampScore(row.aspect_scores[2] + delta + jitter * 0.5),
        aspect_4: clampScore(row.aspect_scores[3] + delta - jitter * 0.4),
        dept_avg: deptPoint ? deptPoint[`dept_${row.dept_id}`] : clampScore(4.4 + delta),
      };
    });
  }

  return {
    terms: chronoYears,
    department_trends,
    teacher_trends,
    daily_responses: buildMockDailyResponses(),
  };
}

function delay(ms = 180) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function getEvalReport(params = {}) {
  if (USE_MOCK) {
    await delay();
    const yearId = Number(params.year_id) || 12;
    const deptId = Number(params.dept_id) || 0;
    const q = String(params.q || '').trim().toLowerCase();
    const yearDelta = TERM_DELTAS[yearId] ?? 0;

    const filteredRows = MOCK_REPORT_ROWS.filter((r) => {
      if (deptId > 0 && r.dept_id !== deptId) return false;
      if (
        q &&
        !r.teacher_name.toLowerCase().includes(q) &&
        !r.subject_code.toLowerCase().includes(q) &&
        !r.subject_name.toLowerCase().includes(q) &&
        !r.dept_name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).map((r) => ({
      ...r,
      avg_score: clampScore(r.avg_score + yearDelta),
      aspect_scores: r.aspect_scores.map((s) => clampScore(s + yearDelta)),
    }));

    const totalResponses = filteredRows.reduce((acc, r) => acc + r.n_students, 0);
    const totalExpected = filteredRows.reduce((acc, r) => acc + r.expected_students, 0);
    const overallAvg = totalResponses
      ? Number(
          (
            filteredRows.reduce((acc, r) => acc + r.avg_score * r.n_students, 0) /
            totalResponses
          ).toFixed(2)
        )
      : 0;
    const responseRate = totalExpected
      ? Number(((totalResponses * 100) / totalExpected).toFixed(1))
      : 0;

    const aspectAverages = MOCK_ASPECTS.map((aspect, idx) => {
      const avg = totalResponses
        ? Number(
            (
              filteredRows.reduce(
                (acc, r) => acc + (r.aspect_scores[idx] || r.avg_score) * r.n_students,
                0
              ) / totalResponses
            ).toFixed(2)
          )
        : 0;
      return { id: aspect.id, name: aspect.name, avg_score: avg };
    });

    const rowKeys = new Set(filteredRows.map((r) => `${r.teacher_id}|${r.subject_code}`));
    const comments = MOCK_COMMENTS.filter((c) =>
      rowKeys.has(`${c.teacher_id}|${c.subject_code}`)
    );

    const trends = buildMockTrends();

    return {
      years: MOCK_REPORT_YEARS,
      departments: MOCK_DEPARTMENTS,
      selected_year_id: yearId,
      thin_threshold: 5,
      summary: {
        total_subjects: filteredRows.length,
        total_teachers: new Set(filteredRows.map((r) => r.teacher_id)).size,
        total_responses: totalResponses,
        overall_avg: overallAvg,
        response_rate: responseRate,
      },
      aspect_averages: aspectAverages,
      rows: filteredRows,
      comments,
      trends,
    };
  }

  const { data } = await axiosClient.get('/reports/evaluation', { params });
  return data;
}

export async function getEvalReportDetail(teacherId, subjectCode, yearId) {
  if (USE_MOCK) {
    await delay(150);
    const row = MOCK_REPORT_ROWS.find(
      (r) => Number(r.teacher_id) === Number(teacherId) && r.subject_code === subjectCode
    );
    if (!row) {
      const err = new Error('ไม่พบข้อมูลรายงานของรายวิชานี้');
      err.userMessage = err.message;
      throw err;
    }

    const questionStats = [];
    MOCK_ASPECTS.forEach((aspect, aIdx) => {
      const base = row.aspect_scores[aIdx] || row.avg_score;
      aspect.questions.forEach((q, qIdx) => {
        const offset = ((qIdx % 3) - 1) * 0.04;
        questionStats.push({
          aspect_id: aspect.id,
          aspect_name: aspect.name,
          question_id: q.id,
          question_text: q.text,
          avg_score: clampScore(base + offset),
          n: row.n_students,
        });
      });
    });

    const comments = MOCK_COMMENTS.filter(
      (c) => Number(c.teacher_id) === Number(teacherId) && c.subject_code === subjectCode
    ).map((c) => c.comment);

    const trends = buildMockTrends();

    return {
      teacher_id: row.teacher_id,
      teacher_name: row.teacher_name,
      dept_name: row.dept_name,
      subject_code: row.subject_code,
      subject_name: row.subject_name,
      year_id: yearId || 12,
      n_students: row.n_students,
      avg_score: row.avg_score,
      question_stats: questionStats,
      comments,
      teacher_trend: trends.teacher_trends[row.teacher_id] || [],
    };
  }

  const { data } = await axiosClient.get(
    `/reports/evaluation/${teacherId}/${encodeURIComponent(subjectCode)}`,
    { params: yearId ? { year_id: yearId } : undefined }
  );
  return data;
}
