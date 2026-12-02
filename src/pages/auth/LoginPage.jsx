import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { USE_MOCK } from '../../api/axiosClient';
import { getStaffGoogleLoginUrl } from '../../api/staffAuth';
import { Button } from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/Skeleton';

const studentSchema = z.object({
  student_code: z.string().trim().min(1, 'กรุณากรอกรหัสนักศึกษา'),
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน'),
  pdpa_consent: z.literal(true, {
    errorMap: () => ({ message: 'กรุณายินยอมนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)' }),
  }),
});

const GOOGLE_ERROR_MESSAGES = {
  google_not_configured:
    'ระบบยังไม่ได้ตั้งค่า Google OAuth (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) กรุณาติดต่อผู้ดูแลระบบ',
  google_cancelled: 'ยกเลิกการเข้าสู่ระบบด้วยบัญชี Google',
  invalid_state: 'เซสชันการเข้าสู่ระบบหมดอายุ กรุณากดเข้าสู่ระบบด้วย Google ใหม่อีกครั้ง',
  unauthorized_email:
    'บัญชี Google นี้ยังไม่ได้รับสิทธิ์เข้าใช้งานในฐานะผู้ดูแลระบบหรือผู้บริหาร หรือบัญชีถูกระงับ',
  google_failed: 'ไม่สามารถยืนยันตัวตนกับ Google ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
};

function GoogleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
      />
    </svg>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, isLoading, role, user, loginStudent, loginStaff } = useAuth();

  const initialTab = searchParams.get('role') === 'staff' ? 'staff' : 'student';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showStudentPwd, setShowStudentPwd] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    const paramRole = searchParams.get('role');
    if (paramRole === 'staff' || paramRole === 'student') {
      setActiveTab(paramRole);
    }
    const errCode = searchParams.get('error');
    if (errCode && GOOGLE_ERROR_MESSAGES[errCode]) {
      setServerError(GOOGLE_ERROR_MESSAGES[errCode]);
    }
  }, [searchParams]);

  const studentForm = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      student_code: USE_MOCK ? '67201010042' : '',
      password: USE_MOCK ? '67201010042' : '',
      pdpa_consent: USE_MOCK ? true : false,
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <CardSkeleton lines={4} />
      </div>
    );
  }

  // Already logged in -> redirect according to role
  if (isAuthenticated) {
    if (role === 'student') {
      return (
        <Navigate
          to={user?.must_change_password ? '/student/change-password' : '/student/home'}
          replace
        />
      );
    }
    if (role === 'head') return <Navigate to="/admin/reports" replace />;
    if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  }

  function handleSwitchTab(nextTab) {
    setActiveTab(nextTab);
    setServerError('');
    setSearchParams(nextTab === 'staff' ? { role: 'staff' } : {}, { replace: true });
  }

  function formatAuthError(err, fallback) {
    const status = err?.response?.status;
    if (status === 429) {
      return (
        err?.userMessage ||
        'บัญชีหรืออุปกรณ์นี้ถูกล็อกชั่วคราวเนื่องจากพยายามเข้าสู่ระบบหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่'
      );
    }
    if (status === 401) {
      return err?.userMessage || 'รหัสนักศึกษาหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง';
    }
    return err?.userMessage || fallback;
  }

  async function onSubmitStudent(values) {
    setServerError('');
    try {
      const res = await loginStudent(values);
      const mustChange = Boolean(
        res?.must_change_password || res?.student?.must_change_password
      );
      navigate(mustChange ? '/student/change-password' : '/student/home', { replace: true });
    } catch (err) {
      setServerError(formatAuthError(err, 'รหัสนักศึกษาหรือรหัสผ่านไม่ถูกต้อง'));
    }
  }

  function handleGoogleLogin() {
    setServerError('');
    setGoogleLoading(true);
    window.location.assign(getStaffGoogleLoginUrl());
  }

  async function handleMockGoogleLogin(email) {
    setServerError('');
    setGoogleLoading(true);
    try {
      const res = await loginStaff({ email });
      const nextRole = res?.user?.role;
      navigate(nextRole === 'head' ? '/admin/reports' : '/admin/dashboard', { replace: true });
    } catch (err) {
      setServerError(err?.userMessage || 'ไม่สามารถเข้าสู่ระบบด้วยบัญชีจำลองได้');
      setGoogleLoading(false);
    }
  }

  const isStaff = activeTab === 'staff';

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface">
      {/* Left Institutional Navy Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-6 flex-col justify-between bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 p-10 xl:p-14 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
            <GraduationCap className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-white">
              วิทยาลัยอาชีวศึกษานครปฐม
            </p>
            <p className="text-xs text-navy-200">Nakhon Pathom Vocational College</p>
          </div>
        </div>

        <div className="max-w-lg space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-navy-100 ring-1 ring-white/15">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            ระบบเชื่อมต่อฐานข้อมูลกลางของสถานศึกษา
          </span>

          <div>
            <h1 className="text-3xl xl:text-4xl font-bold leading-tight tracking-tight">
              ระบบประเมินการสอนของครู
            </h1>
            <p className="mt-3 text-base text-navy-100/90 leading-relaxed">
              ร่วมสะท้อนความคิดเห็นอย่างสร้างสรรค์เพื่อพัฒนาคุณภาพการจัดการเรียนการสอน
              ข้อมูลผู้ประเมินทุกท่านจะถูกเก็บรักษาเป็นความลับตามหลักการคุ้มครองข้อมูลส่วนบุคคล (PDPA)
            </p>
          </div>

          <ul className="space-y-2.5 text-sm text-navy-100">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-navy-300" aria-hidden="true" />
              <span>ไม่เปิดเผยชื่อและรหัสนักศึกษาต่อครูผู้สอน</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-navy-300" aria-hidden="true" />
              <span>รองรับการใช้งานบนสมาร์ตโฟน แท็บเล็ต และคอมพิวเตอร์</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-navy-300" aria-hidden="true" />
              <span>บุคลากรยืนยันตัวตนผ่านบัญชี Google ของสถาบันอย่างปลอดภัย</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-navy-300">
          © งานวัดผลและประเมินผล ฝ่ายวิชาการ วิทยาลัยอาชีวศึกษานครปฐม
        </p>
      </aside>

      {/* Right Login Form Panel (Full-screen on mobile) */}
      <main className="lg:col-span-7 xl:col-span-6 flex flex-col items-center justify-center px-4 py-8 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Top Logo */}
          <div className="text-center lg:text-left">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-800 text-white shadow-xs lg:hidden">
              <GraduationCap className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-navy-900 sm:text-2xl lg:mt-0">
              เข้าสู่ระบบประเมินการสอนของครู
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              วิทยาลัยอาชีวศึกษานครปฐม · เลือกประเภทผู้ใช้งานเพื่อเข้าสู่ระบบ
            </p>
          </div>

          {/* Role Switch Tabs */}
          <div
            role="tablist"
            aria-label="เลือกบทบาทเข้าสู่ระบบ"
            className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-muted p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isStaff}
              onClick={() => handleSwitchTab('student')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 px-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                !isStaff
                  ? 'bg-surface-card text-navy-900 shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>นักเรียน/นักศึกษา</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isStaff}
              onClick={() => handleSwitchTab('staff')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 px-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                isStaff
                  ? 'bg-surface-card text-navy-900 shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>บุคลากร</span>
            </button>
          </div>

          {/* Form Card */}
          <div className="rounded-2xl border border-border bg-surface-card p-6 shadow-[var(--shadow-card)]">
            {serverError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-danger-200 bg-danger-50 p-3.5 text-sm text-danger-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            {!isStaff ? (
              <form
                onSubmit={studentForm.handleSubmit(onSubmitStudent)}
                className="space-y-4"
                noValidate
              >
                <p className="text-xs font-medium text-ink-muted">
                  เข้าสู่ระบบสำหรับนักเรียนและนักศึกษา (ใช้รหัสนักศึกษา)
                </p>

                <div>
                  <label htmlFor="student_code" className="block text-sm font-medium text-ink">
                    รหัสนักศึกษา
                  </label>
                  <input
                    id="student_code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="username"
                    placeholder="เช่น 67309010001"
                    className="mt-1.5 w-full rounded-xl border border-border-strong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-navy-600 focus:outline-none"
                    {...studentForm.register('student_code')}
                  />
                  {studentForm.formState.errors.student_code && (
                    <p className="mt-1 text-xs text-danger-700">
                      {studentForm.formState.errors.student_code.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="student_password"
                    className="block text-sm font-medium text-ink"
                  >
                    รหัสผ่าน
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="student_password"
                      type={showStudentPwd ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="กรอกรหัสผ่าน"
                      className="w-full rounded-xl border border-border-strong bg-white py-2.5 pl-3.5 pr-11 text-sm text-ink placeholder:text-ink-muted focus:border-navy-600 focus:outline-none"
                      {...studentForm.register('password')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowStudentPwd((v) => !v)}
                      aria-label={showStudentPwd ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                    >
                      {showStudentPwd ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {studentForm.formState.errors.password && (
                    <p className="mt-1 text-xs text-danger-700">
                      {studentForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="flex items-start gap-2.5 text-xs text-ink-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 rounded border-border-strong accent-navy-800"
                      {...studentForm.register('pdpa_consent')}
                    />
                    <span>
                      ข้าพเจ้ายินยอมให้ระบบประมวลผลข้อมูลการประเมินตามนโยบายคุ้มครองข้อมูลส่วนบุคคล
                      (PDPA) โดยไม่เปิดเผยตัวตนผู้ประเมินต่อครูผู้สอน
                    </span>
                  </label>
                  {studentForm.formState.errors.pdpa_consent && (
                    <p className="mt-1 text-xs text-danger-700">
                      {studentForm.formState.errors.pdpa_consent.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={studentForm.formState.isSubmitting}
                >
                  {studentForm.formState.isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      กำลังตรวจสอบข้อมูล...
                    </>
                  ) : (
                    'เข้าสู่ระบบนักเรียน / นักศึกษา'
                  )}
                </Button>
              </form>
            ) : (
              /* Staff Tab: Google OAuth ONLY */
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-navy-900">
                    เข้าสู่ระบบสำหรับผู้บริหารและเจ้าหน้าที่
                  </h3>
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    เพื่อความปลอดภัย บุคลากรทุกท่านต้องเข้าสู่ระบบด้วย{' '}
                    <strong className="text-ink">บัญชี Google</strong> ที่ได้รับสิทธิ์ในระบบเท่านั้น
                  </p>
                </div>

                {!USE_MOCK ? (
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={googleLoading}
                    className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-border-strong bg-white px-4 text-sm font-semibold text-ink shadow-2xs transition-colors hover:bg-surface-muted active:bg-slate-200/70 disabled:opacity-60 cursor-pointer"
                  >
                    {googleLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-navy-800" aria-hidden="true" />
                        <span>กำลังเชื่อมต่อไปยัง Google...</span>
                      </>
                    ) : (
                      <>
                        <GoogleIcon />
                        <span>เข้าสู่ระบบด้วยบัญชี Google</span>
                      </>
                    )}
                  </button>
                ) : (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      disabled={googleLoading}
                      onClick={() => handleMockGoogleLogin('admin@nvc.ac.th')}
                      className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-border-strong bg-white px-4 text-sm font-semibold text-ink hover:bg-surface-muted cursor-pointer"
                    >
                      <GoogleIcon />
                      <span>เข้าสู่ระบบด้วย Google (Mock: Admin)</span>
                    </button>
                    <button
                      type="button"
                      disabled={googleLoading}
                      onClick={() => handleMockGoogleLogin('director@nvc.ac.th')}
                      className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-border-strong bg-white px-4 text-sm font-semibold text-ink hover:bg-surface-muted cursor-pointer"
                    >
                      <GoogleIcon />
                      <span>เข้าสู่ระบบด้วย Google (Mock: ผู้บริหาร)</span>
                    </button>
                  </div>
                )}

                <div className="rounded-xl border border-navy-100 bg-navy-50/70 p-3.5 text-xs text-navy-900 space-y-1">
                  <p className="font-semibold">หมายเหตุสำหรับบุคลากร:</p>
                  <p className="text-ink-secondary">
                    • ใช้บัญชี Google (อีเมลที่ลงทะเบียนไว้ในระบบฐานข้อมูลกลาง)
                  </p>
                  <p className="text-ink-secondary">
                    • หากเข้าใช้งานไม่ได้ กรุณาติดต่อผู้ดูแลระบบงานวัดผลและประเมินผล
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
