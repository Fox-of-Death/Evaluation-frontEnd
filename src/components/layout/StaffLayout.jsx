import { useState } from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export function StaffLayout({ user, onLogout, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy-800 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        ข้ามไปยังเนื้อหาหลัก
      </a>

      <Navbar
        user={user}
        onLogout={onLogout}
        isMobileMenuOpen={mobileMenuOpen}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          user={user}
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <div className="flex flex-1 flex-col min-w-0">
          <main
            id="main-content"
            className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto"
          >
            {children}
          </main>

          <footer className="border-t border-border bg-surface-card/60 px-4 py-3 text-center text-xs text-ink-muted sm:px-6">
            ระบบประเมินการสอนของครู โดยเชื่อมต่อฐานข้อมูลกลาง — วิทยาลัยอาชีวศึกษานครปฐม
          </footer>
        </div>
      </div>
    </div>
  );
}
