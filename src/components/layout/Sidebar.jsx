import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { getNavItemsForRole, ROLE_LABELS } from './navigationConfig';

function SidebarNavList({ items, onNavigate }) {
  return (
    <nav aria-label="เมนูหลัก" className="flex-1 space-y-1 px-3 py-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-navy-50 text-navy-900 font-semibold border border-navy-200/80'
                  : 'text-ink-secondary hover:bg-surface-muted hover:text-ink font-medium border border-transparent'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export function Sidebar({ user, isOpen, onClose }) {
  const navItems = getNavItemsForRole(user?.role);
  const roleLabel = ROLE_LABELS[user?.role] || 'ผู้ใช้งาน';

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-border bg-surface-card">
        <div className="px-4 pt-5 pb-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            เมนูการใช้งาน
          </p>
        </div>
        <SidebarNavList items={navItems} />
        <div className="border-t border-border p-4 text-xs text-ink-muted">
          <p className="font-medium text-navy-900">วิทยาลัยอาชีวศึกษานครปฐม</p>
          <p className="mt-0.5">ระบบประเมินการสอนของครู</p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="เมนูนำทางมือถือ"
        >
          <div
            className="fixed inset-0 bg-navy-950/40 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-surface-card shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-navy-900">
                  {user?.name || 'เมนูหลัก'}
                </p>
                <div className="mt-0.5">
                  <Badge variant="navy">{roleLabel}</Badge>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดเมนู"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <SidebarNavList items={navItems} onNavigate={onClose} />
          </div>
        </div>
      )}
    </>
  );
}
