// ข้อมูลจำลองภาษาไทยที่สมจริงสำหรับโหมดพัฒนา (VITE_USE_MOCK=true)
// วิทยาลัยอาชีวศึกษานครปฐม — ระบบประเมินการสอนของครู

const today = new Date();
const startDateObj = new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000);
const endDateObj = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);

export const MOCK_STUDENT = {
  id: 1042,
  student_code: '67201010042',
  name: 'นายธนภัทร วงศ์สุวรรณ',
  level: 'ปวช. ปีที่ 2',
  room: '1',
  dept_name: 'เทคโนโลยีสารสนเทศ',
  role: 'student',
  must_change_password: false,
  class_info: {
    grade: 'ปวช. ปีที่ 2',
    room: '1',
    dept_name: 'เทคโนโลยีสารสนเทศ',
  },
};

export const MOCK_STAFF_USERS = {
  admin: {
    id: 1,
    email: 'admin@nvc.ac.th',
    name: 'นางสาวกัลยา ศรีประเสริฐ',
    role: 'admin',
    dept_name: 'งานวัดผลและประเมินผล',
  },
  head: {
    id: 2,
    email: 'director@nvc.ac.th',
    name: 'นายสมเกียรติ วัฒนากูล',
    role: 'head',
    dept_name: 'ฝ่ายบริหารสถานศึกษา',
  },
};

export const MOCK_YEAR = {
  id: 12,
  academic_year: '2569',
  semester: '1',
  label: 'ภาคเรียนที่ 1 ปีการศึกษา 2569',
  is_open: true,
  start_date: startDateObj.toISOString(),
  end_date: endDateObj.toISOString(),
};

export const MOCK_ASPECTS = [
  {
    id: 1,
    name: 'ด้านที่ 1 การจัดการเรียนการสอน',
    description: 'การเตรียมการสอน การอธิบายเนื้อหา และการถ่ายทอดความรู้ให้ผู้เรียนเข้าใจ',
    sort_order: 1,
    is_active: 1,
    questions: [
      { id: 101, aspect_id: 1, sort_order: 1, text: 'ชี้แจงจุดประสงค์รายวิชา ขอบข่ายเนื้อหา และเกณฑ์การวัดผลอย่างชัดเจนก่อนเริ่มเรียน' },
      { id: 102, aspect_id: 1, sort_order: 2, text: 'ถ่ายทอดเนื้อหาอย่างเป็นลำดับขั้นตอน อธิบายเข้าใจง่าย และยกตัวอย่างประกอบที่สอดคล้องกับงานอาชีพ' },
      { id: 103, aspect_id: 1, sort_order: 3, text: 'เชื่อมโยงความรู้ภาคทฤษฎีสู่การฝึกปฏิบัติจริงในห้องปฏิบัติการหรือสถานประกอบการได้เป็นอย่างดี' },
      { id: 104, aspect_id: 1, sort_order: 4, text: 'เปิดโอกาสให้นักเรียน/นักศึกษาซักถาม แสดงความคิดเห็น และมีส่วนร่วมในกิจกรรมการเรียนรู้' },
      { id: 105, aspect_id: 1, sort_order: 5, text: 'สรุปสาระสำคัญของบทเรียนและทบทวนความเข้าใจหลังจบการสอนในแต่ละคาบเรียน' },
    ],
  },
  {
    id: 2,
    name: 'ด้านที่ 2 การวัดและประเมินผล',
    description: 'ความยุติธรรม ความโปร่งใส และการให้ข้อมูลย้อนกลับเพื่อพัฒนาผู้เรียน',
    sort_order: 2,
    is_active: 1,
    questions: [
      { id: 201, aspect_id: 2, sort_order: 6, text: 'กำหนดเกณฑ์การให้คะแนนและการประเมินผลอย่างโปร่งใส ยุติธรรม และตรวจสอบได้' },
      { id: 202, aspect_id: 2, sort_order: 7, text: 'ใช้วิธีการวัดและประเมินผลที่หลากหลาย เหมาะสมกับลักษณะรายวิชาทั้งภาคทฤษฎีและปฏิบัติ' },
      { id: 203, aspect_id: 2, sort_order: 8, text: 'ตรวจงาน แบบฝึกหัด และชิ้นงานอย่างสม่ำเสมอ พร้อมแจ้งผลการประเมินตามกำหนดเวลา' },
      { id: 204, aspect_id: 2, sort_order: 9, text: 'ให้คำแนะนำและข้อเสนอแนะที่เป็นประโยชน์เพื่อให้นักเรียน/นักศึกษานำไปปรับปรุงพัฒนาตนเอง' },
    ],
  },
  {
    id: 3,
    name: 'ด้านที่ 3 บุคลิกภาพ คุณธรรม และจริยธรรม',
    description: 'ความเป็นแบบอย่างที่ดี ความรับผิดชอบ และการเอาใจใส่ผู้เรียน',
    sort_order: 3,
    is_active: 1,
    questions: [
      { id: 301, aspect_id: 3, sort_order: 10, text: 'เข้าสอนและเลิกสอนตรงต่อเวลาอย่างสม่ำเสมอ รวมถึงจัดการสอนชดเชยเมื่อมีเหตุจำเป็น' },
      { id: 302, aspect_id: 3, sort_order: 11, text: 'แต่งกายสุภาพเรียบร้อย มีบุคลิกภาพเหมาะสม และใช้ภาษาสื่อสารที่สุภาพเป็นแบบอย่างที่ดี' },
      { id: 303, aspect_id: 3, sort_order: 12, text: 'ปฏิบัติต่อนักเรียน/นักศึกษาทุกคนด้วยความเสมอภาค ไม่เลือกปฏิบัติ และรับฟังปัญหาอย่างใส่ใจ' },
      { id: 304, aspect_id: 3, sort_order: 13, text: 'สอดแทรกคุณธรรม จริยธรรม วินัย และจิตสำนึกความรับผิดชอบต่อวิชาชีพในการจัดการเรียนการสอน' },
      { id: 305, aspect_id: 3, sort_order: 14, text: 'ควบคุมอารมณ์ได้ดี สร้างบรรยากาศการเรียนรู้ที่เป็นมิตร อบอุ่น และปลอดภัย' },
    ],
  },
  {
    id: 4,
    name: 'ด้านที่ 4 การบริหารจัดการชั้นเรียนและสื่อการสอน',
    description: 'การใช้สื่อเทคโนโลยี ความปลอดภัยในการฝึกปฏิบัติ และการดูแลชั้นเรียน',
    sort_order: 4,
    is_active: 1,
    questions: [
      { id: 401, aspect_id: 4, sort_order: 15, text: 'ใช้สื่อการสอน เอกสารประกอบ และเทคโนโลยีดิจิทัลที่ทันสมัยช่วยเสริมความเข้าใจในบทเรียน' },
      { id: 402, aspect_id: 4, sort_order: 16, text: 'จัดสภาพแวดล้อมห้องเรียน/ห้องปฏิบัติการให้สะอาด เป็นระเบียบ และคำนึงถึงความปลอดภัยในการปฏิบัติงาน' },
      { id: 403, aspect_id: 4, sort_order: 17, text: 'ดูแลควบคุมระเบียบวินัยในชั้นเรียนได้อย่างเหมาะสม ทำให้บรรยากาศเอื้อต่อการเรียนรู้' },
      { id: 404, aspect_id: 4, sort_order: 18, text: 'มอบหมายงานและใบงานในปริมาณที่เหมาะสมกับเวลาเรียน และสอดคล้องกับสมรรถนะรายวิชา' },
    ],
  },
];

function buildSampleAnswers(baseScores) {
  const result = {};
  let i = 0;
  for (const aspect of MOCK_ASPECTS) {
    for (const q of aspect.questions) {
      result[q.id] = baseScores[i % baseScores.length];
      i += 1;
    }
  }
  return result;
}

const INITIAL_SUBJECTS = [
  {
    teacher_id: 201,
    teacher_name: 'นายสมชาย รัตนพงษ์',
    teacher_position: 'ครูชำนาญการพิเศษ',
    dept_name: 'แผนกวิชาเทคโนโลยีสารสนเทศ',
    subject_code: '20204-2001',
    subject_name: 'การเขียนโปรแกรมคอมพิวเตอร์เบื้องต้น',
    credits: '3 หน่วยกิต (4 ชม./สัปดาห์)',
    room: 'ปวช. 2/1',
    done: null,
  },
  {
    teacher_id: 202,
    teacher_name: 'นางสุภาพร จันทร์เพ็ญ',
    teacher_position: 'ครูชำนาญการ',
    dept_name: 'แผนกวิชาเทคโนโลยีสารสนเทศ',
    subject_code: '20204-2004',
    subject_name: 'ระบบฐานข้อมูลเบื้องต้น',
    credits: '3 หน่วยกิต (4 ชม./สัปดาห์)',
    room: 'ปวช. 2/1',
    done: null,
  },
  {
    teacher_id: 203,
    teacher_name: 'นายวิชัย ศรีสวัสดิ์',
    teacher_position: 'ครูชำนาญการพิเศษ',
    dept_name: 'แผนกวิชาช่างไฟฟ้ากำลัง',
    subject_code: '20104-2001',
    subject_name: 'งานไฟฟ้าและอิเล็กทรอนิกส์เบื้องต้น',
    credits: '2 หน่วยกิต (4 ชม./สัปดาห์)',
    room: 'ปวช. 2/1',
    done: {
      id: 9001,
      avg_score: 4.78,
      submitted_at: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
    savedAnswers: buildSampleAnswers([5, 5, 5, 4, 5, 5, 4, 5, 5, 5, 5, 5, 4, 5, 5, 5, 4, 5]),
    savedComment: 'อาจารย์อธิบายขั้นตอนการต่อวงจรและเน้นความปลอดภัยในห้องปฏิบัติการดีมากครับ ทำให้เข้าใจง่ายขึ้นเยอะ',
  },
  {
    teacher_id: 204,
    teacher_name: 'นายณัฐพงษ์ กิตติคุณ',
    teacher_position: 'ครูผู้ช่วย',
    dept_name: 'แผนกวิชาช่างยนต์',
    subject_code: '20101-2002',
    subject_name: 'งานเครื่องยนต์แก๊สโซลีน',
    credits: '3 หน่วยกิต (6 ชม./สัปดาห์)',
    room: 'ปวช. 2/1',
    done: null,
  },
  {
    teacher_id: 205,
    teacher_name: 'นางสาวนันทนา อินทร์แก้ว',
    teacher_position: 'ครูชำนาญการ',
    dept_name: 'แผนกวิชาการบัญชี',
    subject_code: '20201-2001',
    subject_name: 'การบัญชีเบื้องต้น',
    credits: '3 หน่วยกิต (4 ชม./สัปดาห์)',
    room: 'ปวช. 2/1',
    done: {
      id: 9002,
      avg_score: 4.56,
      submitted_at: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    savedAnswers: buildSampleAnswers([5, 4, 5, 4, 5, 5, 4, 4, 5, 5, 5, 4, 5, 4, 5, 4, 5, 4]),
    savedComment: 'เอกสารประกอบการสอนและโจทย์ฝึกหัดชัดเจนดี อยากให้เพิ่มตัวอย่างการปิดบัญชีอีกเล็กน้อยครับ',
  },
  {
    teacher_id: 206,
    teacher_name: 'นางสาวปิยะนุช ธรรมรักษ์',
    teacher_position: 'ครู คศ.1',
    dept_name: 'แผนกวิชาการตลาด',
    subject_code: '20202-2001',
    subject_name: 'หลักการตลาด',
    credits: '2 หน่วยกิต (3 ชม./สัปดาห์)',
    room: 'ปวช. 2/1',
    done: null,
  },
  {
    teacher_id: 207,
    teacher_name: 'นายประเสริฐ มั่งมี',
    teacher_position: 'ครูชำนาญการ',
    dept_name: 'แผนกวิชาสามัญสัมพันธ์',
    subject_code: '20000-1201',
    subject_name: 'ภาษาอังกฤษในชีวิตจริง',
    credits: '2 หน่วยกิต (2 ชม./สัปดาห์)',
    room: 'ปวช. 2/1',
    done: {
      id: 9003,
      avg_score: 4.39,
      submitted_at: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    savedAnswers: buildSampleAnswers([4, 4, 5, 4, 4, 5, 4, 4, 5, 5, 5, 4, 4, 5, 4, 4, 5, 4]),
    savedComment: 'บรรยากาศในห้องเรียนสนุกและเป็นกันเอง ช่วยให้กล้าฝึกพูดภาษาอังกฤษมากขึ้น',
  },
  {
    teacher_id: 208,
    teacher_name: 'นางอรุณี บุญเลิศ',
    teacher_position: 'ครูชำนาญการพิเศษ',
    dept_name: 'แผนกวิชาสามัญสัมพันธ์',
    subject_code: '20000-1401',
    subject_name: 'คณิตศาสตร์พื้นฐานอาชีพ',
    credits: '2 หน่วยกิต (2 ชม./สัปดาห์)',
    room: 'ปวช. 2/1',
    done: null,
  },
  {
    teacher_id: 209,
    teacher_name: 'นายเกรียงไกร พงศ์พิพัฒน์',
    teacher_position: 'ครูชำนาญการ',
    dept_name: 'แผนกวิชาคอมพิวเตอร์ธุรกิจ',
    subject_code: '20204-2103',
    subject_name: 'การพัฒนาเว็บแอปพลิเคชัน',
    credits: '3 หน่วยกิต (4 ชม./สัปดาห์)',
    room: 'ปวช. 2/1',
    done: {
      id: 9004,
      avg_score: 4.89,
      submitted_at: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    savedAnswers: buildSampleAnswers([5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 4, 5, 5, 4, 5]),
    savedComment: 'อาจารย์สอนทันสมัย มีตัวอย่างโค้ดและให้คำปรึกษาโครงงานอย่างใกล้ชิดมากครับ',
  },
];

// ประวัติภาคเรียนก่อนหน้า เพื่อให้ทดสอบตัวกรองปีการศึกษา/ภาคเรียนและ pagination ได้ครบ
const PAST_HISTORY_ITEMS = [
  {
    id: 8001,
    teacher_id: 210,
    teacher_name: 'นายอนุชา ปรีชาชาญ',
    dept_name: 'แผนกวิชาเทคโนโลยีสารสนเทศ',
    subject_code: '20204-1001',
    subject_name: 'คอมพิวเตอร์และสารสนเทศเพื่องานอาชีพ',
    academic_year: '2568',
    semester: '2',
    term_label: 'ภาคเรียนที่ 2 ปีการศึกษา 2568',
    avg_score: 4.67,
    submitted_at: '2026-02-18T10:25:00.000Z',
    answers: buildSampleAnswers([5, 5, 4, 5, 5, 4, 5, 5, 4, 5, 5, 4, 5, 5, 4, 5, 5, 4]),
    comment: 'ได้ฝึกใช้งานโปรแกรมสำนักงานและเครื่องมือดิจิทัลอย่างครบถ้วน',
  },
  {
    id: 8002,
    teacher_id: 211,
    teacher_name: 'นางสาวรัตนาภรณ์ แสงทอง',
    dept_name: 'แผนกวิชาสามัญสัมพันธ์',
    subject_code: '20000-1101',
    subject_name: 'ภาษาไทยพื้นฐาน',
    academic_year: '2568',
    semester: '2',
    term_label: 'ภาคเรียนที่ 2 ปีการศึกษา 2568',
    avg_score: 4.5,
    submitted_at: '2026-02-17T14:10:00.000Z',
    answers: buildSampleAnswers([5, 4, 5, 4, 5, 4, 5, 4, 5, 5, 4, 5, 4, 5, 4, 5, 4, 4]),
    comment: 'อาจารย์สอนการเขียนรายงานและจดหมายราชการได้เข้าใจง่าย',
  },
  {
    id: 8003,
    teacher_id: 212,
    teacher_name: 'นายพิเชษฐ์ เจริญสุข',
    dept_name: 'แผนกวิชาช่างไฟฟ้ากำลัง',
    subject_code: '20104-1002',
    subject_name: 'เครื่องมือวัดไฟฟ้าเบื้องต้น',
    academic_year: '2568',
    semester: '2',
    term_label: 'ภาคเรียนที่ 2 ปีการศึกษา 2568',
    avg_score: 4.44,
    submitted_at: '2026-02-16T09:40:00.000Z',
    answers: buildSampleAnswers([4, 5, 4, 4, 5, 4, 5, 4, 4, 5, 5, 4, 4, 5, 4, 5, 4, 4]),
    comment: 'มีอุปกรณ์ฝึกปฏิบัติครบและอาจารย์คอยดูแลใกล้ชิด',
  },
  {
    id: 8004,
    teacher_id: 213,
    teacher_name: 'นางวันดี สุขสำราญ',
    dept_name: 'แผนกวิชาการบัญชี',
    subject_code: '20201-1001',
    subject_name: 'หลักการบัญชี 1',
    academic_year: '2568',
    semester: '1',
    term_label: 'ภาคเรียนที่ 1 ปีการศึกษา 2568',
    avg_score: 4.72,
    submitted_at: '2025-09-22T15:05:00.000Z',
    answers: buildSampleAnswers([5, 5, 5, 4, 5, 5, 5, 4, 5, 5, 5, 5, 4, 5, 5, 4, 5, 4]),
    comment: 'อาจารย์ใจดี อธิบายซ้ำเมื่อนักเรียนไม่เข้าใจเสมอ',
  },
];

// Mutable in-memory mock store for current session
let mockSubjectsState = INITIAL_SUBJECTS.map((item) => ({
  ...item,
  done: item.done ? { ...item.done } : null,
  savedAnswers: item.savedAnswers ? { ...item.savedAnswers } : null,
}));

export function getMockEvalHome() {
  const matched = mockSubjectsState.map(({ savedAnswers, savedComment, ...rest }) => rest);
  const doneCount = matched.filter((m) => Boolean(m.done)).length;
  return {
    student: { ...MOCK_STUDENT },
    year: { ...MOCK_YEAR },
    matched,
    extras: [],
    progress: {
      done: doneCount,
      total: matched.length,
      percent: matched.length ? Math.round((doneCount * 100) / matched.length) : 0,
    },
    grade_notice: {
      enabled: false,
      release_date: '',
    },
  };
}

export function getMockEvalForm(teacherId, subjectCode) {
  const item = mockSubjectsState.find(
    (s) => Number(s.teacher_id) === Number(teacherId) && s.subject_code === subjectCode
  );
  if (!item) {
    const err = new Error('ไม่พบรายวิชานี้ในภาคเรียนที่เปิดให้ประเมิน');
    err.userMessage = 'ไม่พบรายวิชานี้ในภาคเรียนที่เปิดให้ประเมิน';
    throw err;
  }

  return {
    year: { ...MOCK_YEAR },
    target: {
      teacher_id: item.teacher_id,
      teacher_name: item.teacher_name,
      teacher_position: item.teacher_position,
      dept_name: item.dept_name,
      subject_code: item.subject_code,
      subject_name: item.subject_name,
      credits: item.credits,
      room: item.room,
      is_extra: false,
    },
    mismatch: { bad: false, note: '', class_text: '' },
    already: item.done ? { ...item.done } : null,
    answers: item.savedAnswers ? { ...item.savedAnswers } : {},
    comment: item.savedComment || '',
    aspects: MOCK_ASPECTS,
  };
}

export function saveMockEval({ teacher_id, subject_code, scores, comment }) {
  const idx = mockSubjectsState.findIndex(
    (s) => Number(s.teacher_id) === Number(teacher_id) && s.subject_code === subject_code
  );
  if (idx === -1) {
    const err = new Error('ไม่พบรายวิชานี้ในภาคเรียนที่เปิดให้ประเมิน');
    err.userMessage = 'ไม่พบรายวิชานี้ในภาคเรียนที่เปิดให้ประเมิน';
    throw err;
  }
  if (mockSubjectsState[idx].done) {
    const err = new Error('คุณได้ประเมินรายวิชานี้ไปแล้ว');
    err.response = { status: 409, data: { error: 'คุณได้ประเมินรายวิชานี้ไปแล้ว' } };
    err.userMessage = 'คุณได้ประเมินรายวิชานี้ไปแล้ว';
    throw err;
  }

  const values = Object.values(scores).map(Number);
  const avgScore = Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(2));
  const evalId = 9100 + idx;
  const submittedAt = new Date().toISOString();

  mockSubjectsState[idx] = {
    ...mockSubjectsState[idx],
    done: {
      id: evalId,
      avg_score: avgScore,
      submitted_at: submittedAt,
    },
    savedAnswers: { ...scores },
    savedComment: (comment || '').trim(),
  };

  return { ok: true, evaluation_id: evalId, avg_score: avgScore };
}

export function getMockEvalHistory() {
  const currentSubmitted = mockSubjectsState
    .filter((s) => Boolean(s.done))
    .map((s) => ({
      id: s.done.id,
      teacher_id: s.teacher_id,
      teacher_name: s.teacher_name,
      dept_name: s.dept_name,
      subject_code: s.subject_code,
      subject_name: s.subject_name,
      academic_year: MOCK_YEAR.academic_year,
      semester: MOCK_YEAR.semester,
      term_label: MOCK_YEAR.label,
      avg_score: s.done.avg_score,
      submitted_at: s.done.submitted_at,
      answers: s.savedAnswers || {},
      comment: s.savedComment || '',
    }));

  const combined = [...currentSubmitted, ...PAST_HISTORY_ITEMS].sort(
    (a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
  );

  return {
    items: combined,
    aspects: MOCK_ASPECTS,
  };
}
