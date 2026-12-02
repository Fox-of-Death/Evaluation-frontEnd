/**
 * แปลงคะแนนเฉลี่ย (1.00 - 5.00) เป็นระดับผลการประเมินตามเกณฑ์มาตรฐาน 5 ระดับ
 * @param {number | string | null | undefined} score
 * @returns {{ level: string, variant: 'success' | 'info' | 'warning' | 'danger' | 'neutral' }}
 */
export function getScoreLevel(score) {
  const num = Number(score);
  if (!Number.isFinite(num) || num <= 0) {
    return { level: 'ไม่มีข้อมูล', variant: 'neutral' };
  }
  if (num >= 4.5) {
    return { level: 'มากที่สุด', variant: 'success' };
  }
  if (num >= 3.5) {
    return { level: 'มาก', variant: 'info' };
  }
  if (num >= 2.5) {
    return { level: 'ปานกลาง', variant: 'warning' };
  }
  if (num >= 1.5) {
    return { level: 'น้อย', variant: 'danger' };
  }
  return { level: 'น้อยที่สุด', variant: 'danger' };
}

export const SCORE_OPTIONS = [
  { value: 5, label: 'มากที่สุด' },
  { value: 4, label: 'มาก' },
  { value: 3, label: 'ปานกลาง' },
  { value: 2, label: 'น้อย' },
  { value: 1, label: 'น้อยที่สุด' },
];
