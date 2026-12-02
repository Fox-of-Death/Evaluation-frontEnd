import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { changeStudentPassword } from '../../api/studentAuth';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const changePasswordSchema = z
  .object({
    current_password: z.string().max(128).optional().default(''),
    new_password: z
      .string()
      .min(8, 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร')
      .max(128, 'รหัสผ่านยาวเกินไป')
      .refine((v) => !/^\d+$/.test(v), 'เพื่อความปลอดภัย กรุณาอย่าใช้ตัวเลขล้วนเป็นรหัสผ่าน'),
    confirm_password: z.string().min(1, 'กรุณายืนยันรหัสผ่านใหม่'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน',
    path: ['confirm_password'],
  });

export function StudentChangePasswordPage() {
  const navigate = useNavigate();
  const { user, markPasswordChanged } = useAuth();
  const isForced = Boolean(user?.must_change_password);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const form = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
  });

  async function onSubmit(values) {
    setServerError('');
    setSuccessMsg('');
    if (values.new_password === user?.student_code) {
      form.setError('new_password', {
        message: 'กรุณาอย่าใช้รหัสนักศึกษาเป็นรหัสผ่านใหม่',
      });
      return;
    }

    try {
      const res = await changeStudentPassword(values);
      markPasswordChanged();
      setSuccessMsg(res?.message || 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว');
      form.reset();
      if (isForced) {
        setTimeout(() => navigate('/student/home', { replace: true }), 900);
      }
    } catch (err) {
      setServerError(err?.userMessage || 'ไม่สามารถเปลี่ยนรหัสผ่านได้ กรุณาลองใหม่');
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div>
        <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">เปลี่ยนรหัสผ่าน</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          ตั้งรหัสผ่านใหม่ที่มีความยาวอย่างน้อย 8 ตัวอักษร และไม่ใช้ตัวเลขล้วนหรือรหัสนักศึกษา
        </p>
      </div>

      {isForced && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-warning-200 bg-warning-50 p-4 text-sm text-warning-700"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">กรุณาตั้งรหัสผ่านใหม่ก่อนเข้าใช้งานระบบ</p>
            <p className="mt-0.5 text-xs">
              เพื่อความปลอดภัยของบัญชี ระบบกำหนดให้เปลี่ยนรหัสผ่านเริ่มต้นก่อนเริ่มทำแบบประเมิน
            </p>
          </div>
        </div>
      )}

      <Card>
        <CardHeader
          title="กำหนดรหัสผ่านใหม่"
          description={`บัญชีนักศึกษา: ${user?.name || '-'} (${user?.student_code || '-'})`}
        />
        <CardBody>
          {serverError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-danger-200 bg-danger-50 p-3 text-sm text-danger-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2 rounded-xl border border-success-200 bg-success-50 p-3 text-sm text-success-700"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {!isForced && (
              <div>
                <label htmlFor="current_password" className="block text-sm font-medium text-ink">
                  รหัสผ่านปัจจุบัน
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="current_password"
                    type={showCurrent ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-border-strong bg-white py-2.5 pl-3.5 pr-11 text-sm text-ink focus:border-navy-600 focus:outline-none"
                    {...form.register('current_password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    aria-label={showCurrent ? 'ซ่อนรหัสผ่านปัจจุบัน' : 'แสดงรหัสผ่านปัจจุบัน'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                  >
                    {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="new_password" className="block text-sm font-medium text-ink">
                รหัสผ่านใหม่
              </label>
              <div className="relative mt-1.5">
                <input
                  id="new_password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="อย่างน้อย 8 ตัวอักษร (ควรผสมตัวอักษรและตัวเลข)"
                  className="w-full rounded-xl border border-border-strong bg-white py-2.5 pl-3.5 pr-11 text-sm text-ink focus:border-navy-600 focus:outline-none"
                  {...form.register('new_password')}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? 'ซ่อนรหัสผ่านใหม่' : 'แสดงรหัสผ่านใหม่'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.formState.errors.new_password && (
                <p className="mt-1 text-xs text-danger-700">
                  {form.formState.errors.new_password.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="confirm_password" className="block text-sm font-medium text-ink">
                ยืนยันรหัสผ่านใหม่
              </label>
              <div className="relative mt-1.5">
                <input
                  id="confirm_password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                  className="w-full rounded-xl border border-border-strong bg-white py-2.5 pl-3.5 pr-11 text-sm text-ink focus:border-navy-600 focus:outline-none"
                  {...form.register('confirm_password')}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'ซ่อนยืนยันรหัสผ่าน' : 'แสดงยืนยันรหัสผ่าน'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.formState.errors.confirm_password && (
                <p className="mt-1 text-xs text-danger-700">
                  {form.formState.errors.confirm_password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  กำลังบันทึกรหัสผ่านใหม่...
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  บันทึกรหัสผ่านใหม่
                </>
              )}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
