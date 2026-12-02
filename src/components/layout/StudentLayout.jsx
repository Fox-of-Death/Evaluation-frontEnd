import { Link, NavLink } from 'react-router-dom';
import { ClipboardCheck, GraduationCap, History, KeyRound, LogOut } from 'lucide-react';
import { Button } from '../ui/Button';

const STUDENT_NAV_ITEMS = [
  { label: 'หน้าหลัก', to: '/student/home', icon: ClipboardCheck },
  { label: 'ประวัติการประเมิน', to: '/student/history', icon: History },
  { label: 'เปลี่ยนรหัสผ่าน', to: '/student/change-password', icon: KeyRound },
];

export function StudentLayout({ user, onLogout, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy-800 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        ข้ามไปยังเนื้อหาหลัก
      </a>

      {/* Sticky Top Navbar (No Sidebar for Student) */}
      <header className="sticky top-0 z-30 h-16 border-b border-border bg-surface-card/95 backdrop-blur supports-[backdrop-filter]:bg-surface-card/85">
        <div className="mx-auto flex h-full max-w-[1100px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-white shadow-xs">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-navy-900 leading-tight">
                ระบบประเมินการสอนของครู
              </p>
              <p className="truncate text-xs text-ink-muted leading-tight">
                วิทยาลัยอาชีวศึกษานครปฐม
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="เมนูหลักนักเรียน" className="hidden md:flex items-center gap-1">
            {STUDENT_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-navy-50 text-navy-900 font-semibold'
                        : 'text-ink-secondary hover:bg-surface-muted hover:text-ink font-medium'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Student Info & Logout */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {user && (
              <div className="hidden sm:block text-right leading-tight">
                <p className="text-sm font-medium text-ink">{user.name || '-'}</p>
                <p className="text-xs text-ink-muted">
                  รหัส {user.student_code || '-'}
                </p>
              </div>
            )}
            {onLogout && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onLogout}
                aria-label="ออกจากระบบ"
                className="text-ink-secondary hover:bg-danger-50 hover:text-danger-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">ออกจากระบบ</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Centered (max-width 1100px) */}
      <main
        id="main-content"
        className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-10"
      >
        {children}
      </main>

      {/* Desktop Footer */}
      <footer className="hidden md:block border-t border-border bg-surface-card/60 px-4 py-3 text-center text-xs text-ink-muted">
        ระบบประเมินการสอนของครู โดยเชื่อมต่อฐานข้อมูลกลาง — วิทยาลัยอาชีวศึกษานครปฐม
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="แถบนำทางมือถือ"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface-card/95 backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-3">
          {STUDENT_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'text-navy-800 bg-navy-50/70'
                      : 'text-ink-muted hover:text-ink'
                  }`
                }
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
