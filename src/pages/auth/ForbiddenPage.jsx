import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';

export function ForbiddenPage() {
  const { role } = useAuth();
  const homePath =
    role === 'student'
      ? '/student/home'
      : role === 'head'
        ? '/admin/reports'
        : role === 'admin'
          ? '/admin/dashboard'
          : '/';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-danger-200 bg-danger-50 text-danger-700">
        <ShieldAlert className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-2xl font-bold text-navy-900">ไม่มีสิทธิ์เข้าถึงหน้านี้ (403)</h1>
      <p className="mt-2 max-w-md text-sm text-ink-secondary">
        บัญชีผู้ใช้งานของคุณไม่มีสิทธิ์เข้าถึงส่วนนี้ กรุณากลับไปยังหน้าหลักตามบทบาทของคุณ
      </p>
      <div className="mt-6">
        <Link to={homePath}>
          <Button variant="primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            กลับไปยังหน้าหลัก
          </Button>
        </Link>
      </div>
    </div>
  );
}
