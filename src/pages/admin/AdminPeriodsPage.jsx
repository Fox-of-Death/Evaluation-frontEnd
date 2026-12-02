import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Save,
} from 'lucide-react';
import { getAdminSettings, saveAdminSettings } from '../../api/adminEval';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';

export function AdminPeriodsPage() {
  const queryClient = useQueryClient();
  const [enabled, setEnabled] = useState(true);
  const [yearId, setYearId] = useState(0);
  const [gradeNoticeEnabled, setGradeNoticeEnabled] = useState(false);
  const [gradeReleaseDate, setGradeReleaseDate] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: getAdminSettings,
  });

  useEffect(() => {
    if (!data?.settings) return;
    const yearsList = data.years || [];
    const activeYear =
      yearsList.find((y) => Boolean(y.is_active) || Number(y.is_current) === 1) ||
      yearsList[0];
    const savedId = Number(data.settings.student_evaluation_year_id) || 0;
    const validSaved = yearsList.some((y) => Number(y.id) === savedId);

    setEnabled(String(data.settings.student_evaluation_enabled) === '1');
    setYearId(validSaved ? savedId : Number(activeYear?.id) || 0);
    setGradeNoticeEnabled(String(data.settings.student_grade_notice_enabled) === '1');
    setGradeReleaseDate(data.settings.student_grade_release_date || '');
  }, [data]);

  const saveMut = useMutation({
    mutationFn: saveAdminSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      setFeedback({ type: 'success', text: 'บันทึกการตั้งค่ารอบการประเมินเรียบร้อยแล้ว' });
    },
    onError: (err) => {
      setFeedback({
        type: 'error',
        text: err?.userMessage || 'ไม่สามารถบันทึกการตั้งค่าได้',
      });
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    saveMut.mutate({
      student_evaluation_enabled: enabled,
      student_evaluation_year_id: Number(yearId) || 0,
      student_grade_notice_enabled: gradeNoticeEnabled,
      student_grade_release_date: gradeReleaseDate.trim(),
    });
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl space-y-4">
        <CardSkeleton lines={4} />
        <CardSkeleton lines={3} />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="ไม่สามารถโหลดการตั้งค่ารอบการประเมินได้"
        description={error?.userMessage}
        onRetry={() => refetch()}
      />
    );
  }

  const years = data?.years || [];

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">
            ตั้งค่ารอบการประเมิน
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            ควบคุมการเปิด-ปิดระบบประเมินการสอนและเลือกภาคเรียนที่เปิดให้นักศึกษาประเมิน
          </p>
        </div>
        <Badge variant={enabled ? 'success' : 'danger'}>
          {enabled ? 'กำลังเปิดรับการประเมิน' : 'ปิดรับการประเมิน'}
        </Badge>
      </div>

      {feedback.text && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'border-danger-200 bg-danger-50 text-danger-700'
              : 'border-success-200 bg-success-50 text-success-700'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card>
          <CardHeader
            title="สถานะการเปิด-ปิดรอบการประเมิน"
            description="หากปิดใช้งาน นักศึกษาจะไม่สามารถเข้าทำแบบประเมินได้ชั่วคราว"
          />
          <CardBody className="space-y-5">
            <label className="flex items-start justify-between gap-4 rounded-xl border border-border bg-surface/60 p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-ink">
                  เปิดให้นักเรียน/นักศึกษาประเมินการสอนของครู
                </p>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  เปิดใช้งานเมื่อเข้าสู่ช่วงเวลาการประเมินประจำภาคเรียน
                </p>
              </div>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="mt-1 h-5 w-5 accent-navy-800"
              />
            </label>

            <div>
              <label htmlFor="period-year" className="block text-sm font-medium text-ink">
                ภาคเรียน / ปีการศึกษาที่เปิดให้ประเมิน
              </label>
              <div className="relative mt-1.5">
                <CalendarClock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <select
                  id="period-year"
                  value={yearId}
                  onChange={(e) => setYearId(Number(e.target.value))}
                  disabled={years.length === 0}
                  className="h-10 w-full rounded-xl border border-border-strong bg-white pl-9 pr-3 text-sm text-ink focus:border-navy-600 focus:outline-none disabled:bg-surface-muted"
                >
                  {years.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.name || `ภาคเรียนที่ ${y.semester} ปีการศึกษา ${y.year}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="ข้อความแจ้งเตือนกำหนดประกาศผลการเรียน"
            description="แสดงข้อความแจ้งเตือนเพิ่มเติมในหน้ารายการประเมินของนักศึกษา (ไม่บังคับ)"
          />
          <CardBody className="space-y-4">
            <label className="flex items-center gap-3 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={gradeNoticeEnabled}
                onChange={(e) => setGradeNoticeEnabled(e.target.checked)}
                className="h-4 w-4 accent-navy-800"
              />
              <span>แสดงข้อความแจ้งเตือนวันประกาศผลการเรียน</span>
            </label>

            {gradeNoticeEnabled && (
              <div>
                <label htmlFor="grade-date" className="block text-sm font-medium text-ink">
                  วันที่ประกาศผลการเรียน
                </label>
                <input
                  id="grade-date"
                  type="text"
                  value={gradeReleaseDate}
                  onChange={(e) => setGradeReleaseDate(e.target.value)}
                  placeholder="เช่น 25 ธันวาคม 2569"
                  className="mt-1.5 w-full rounded-xl border border-border-strong bg-white px-3.5 py-2.5 text-sm text-ink focus:border-navy-600 focus:outline-none"
                />
              </div>
            )}
          </CardBody>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="lg" disabled={saveMut.isPending}>
            <Save className="h-4 w-4" aria-hidden="true" />
            {saveMut.isPending ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}
          </Button>
        </div>
      </form>
    </div>
  );
}
