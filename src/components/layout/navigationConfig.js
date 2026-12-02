import {
  ClipboardCheck,
  History,
  KeyRound,
  LayoutDashboard,
  FolderTree,
  ListChecks,
  CalendarClock,
  BarChart3,
  FileSpreadsheet,
} from 'lucide-react';

export const ROLE_LABELS = {
  student: 'นักเรียน / นักศึกษา',
  admin: 'ผู้ดูแลระบบ',
  head: 'ผู้บริหาร',
};

export const NAV_BY_ROLE = {
  student: [
    {
      label: 'หน้าหลัก',
      to: '/student/home',
      icon: ClipboardCheck,
    },
    {
      label: 'ประวัติการประเมิน',
      to: '/student/history',
      icon: History,
    },
    {
      label: 'เปลี่ยนรหัสผ่าน',
      to: '/student/change-password',
      icon: KeyRound,
    },
  ],
  head: [
    {
      label: 'ภาพรวม',
      to: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'รายงานผล',
      to: '/admin/reports',
      icon: BarChart3,
    },
  ],
  admin: [
    {
      label: 'ภาพรวม',
      to: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'รายงานผล',
      to: '/admin/reports',
      icon: BarChart3,
    },
    {
      label: 'จัดการหมวดหมู่',
      to: '/admin/categories',
      icon: FolderTree,
    },
    {
      label: 'จัดการข้อคำถาม',
      to: '/admin/questions',
      icon: ListChecks,
    },
    {
      label: 'รอบการประเมิน',
      to: '/admin/periods',
      icon: CalendarClock,
    },
    {
      label: 'ผลรายวิชา / ล้างคำตอบ',
      to: '/admin/results',
      icon: FileSpreadsheet,
    },
  ],
};

export function getNavItemsForRole(role) {
  return NAV_BY_ROLE[role] || [];
}
