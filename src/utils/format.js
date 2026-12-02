/**
 * จัดรูปแบบตัวเลขทศนิยม (เช่น คะแนนเฉลี่ย 4.65)
 */
export function formatScore(value, digits = 2) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '-';
  return num.toFixed(digits);
}

/**
 * จัดรูปแบบจำนวนเต็มพร้อมเครื่องหมายจุลภาค
 */
export function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '-';
  return new Intl.NumberFormat('th-TH').format(num);
}

/**
 * จัดรูปแบบร้อยละ (0 - 100)
 */
export function formatPercent(value, digits = 1) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '-';
  return `${num.toFixed(digits)}%`;
}

/**
 * จัดรูปแบบวันที่และเวลาแบบไทย
 */
export function formatThaiDateTime(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

/**
 * จัดรูปแบบวันที่แบบไทย (ไม่รวมเวลา)
 */
export function formatThaiDate(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
  }).format(d);
}

/**
 * คำนวณจำนวนวันที่เหลือจนถึงวันสิ้นสุด
 */
export function getRemainingDays(endDateInput) {
  if (!endDateInput) return null;
  const end = new Date(endDateInput);
  if (Number.isNaN(end.getTime())) return null;
  const diffMs = end.getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * ดึงตัวอักษรย่อชื่อครู (ตัดคำนำหน้าไทยออก)
 */
export function getTeacherInitials(fullName) {
  if (!fullName) return 'ค';
  const cleaned = String(fullName)
    .replace(/^(นางสาว|นาง|นาย|ดร\.|ผศ\.|รศ\.|ศ\.|ว่าที่\s*ร\.ต\.|ครู|อาจารย์)\s*/g, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`;
  }
  return cleaned.slice(0, 2) || 'ค';
}
