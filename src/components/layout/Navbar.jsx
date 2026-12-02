import { Link } from 'react-router-dom';
import { GraduationCap, LogOut, Menu } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ROLE_LABELS } from './navigationConfig';

export function Navbar({ user, onOpenMobileMenu, onLogout, isMobileMenuOpen }) {
  const roleLabel = ROLE_LABELS[user?.role] || 'ผู้ใช้งาน';

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-surface-card/95 backdrop-blur supports-[backdrop-filter]:bg-surface-card/85">
      <div className="flex h-full items-center justify-between gap-3 px-4 lg:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="เปิดเมนูนำทาง"
            aria-expanded={isMobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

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
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden sm:flex items-center gap-2.5 text-right">
              <div className="leading-tight">
                <p className="text-sm font-medium text-ink">{user.name || user.username}</p>
                {user.subtitle && (
                  <p className="text-xs text-ink-muted">{user.subtitle}</p>
                )}
              </div>
              <Badge variant="navy">{roleLabel}</Badge>
            </div>
          )}

          {onLogout && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              aria-label="ออกจากระบบ"
              className="text-ink-secondary hover:text-danger-700 hover:bg-danger-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">ออกจากระบบ</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
