import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  GraduationCap,
  Play,
  Plus,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import {
  encodeEvalId,
  getStudentEvalAddChoices,
  getStudentEvalHome,
} from '../../api/studentEval';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { CardSkeleton, Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import {
  formatThaiDate,
  getRemainingDays,
  getTeacherInitials,
} from '../../utils/format';

const FILTER_TABS = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'pending', label: 'ยังไม่ประเมิน' },
  { key: 'done', label: 'ประเมินแล้ว' },
];

export function StudentHomePage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [extraSearch, setExtraSearch] = useState('');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['student', 'evaluation', 'home'],
    queryFn: getStudentEvalHome,
  });

  const extraQuery = useQuery({
    queryKey: ['student', 'evaluation', 'add', extraSearch],
    queryFn: () => getStudentEvalAddChoices(extraSearch),
    enabled: showAddModal,
  });

  const subjects = data?.matched || [];
  const student = data?.student || {};
  const classInfo = student.class_info || {};
  const year = data?.year || null;
  const progress = data?.progress || { done: 0, total: 0, percent: 0 };

  const counts = useMemo(() => {
    const done = subjects.filter((s) => Boolean(s.done)).length;
    return {
      all: subjects.length,
      pending: subjects.length - done,
      done,
    };
  }, [subjects]);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjects.filter((item) => {
      if (statusFilter === 'pending' && item.done) return false;
      if (statusFilter === 'done' && !item.done) return false;
      if (!q) return true;
      return (
        String(item.teacher_name || '').toLowerCase().includes(q) ||
        String(item.subject_code || '').toLowerCase().includes(q) ||
        String(item.subject_name || '').toLowerCase().includes(q) ||
        String(item.dept_name || '').toLowerCase().includes(q)
      );
    });
  }, [subjects, statusFilter, searchQuery]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <CardSkeleton lines={3} />
          </div>
          <CardSkeleton lines={3} />
        </div>
        <Card>
          <CardBody className="space-y-3">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-full rounded-full" />
          </CardBody>
        </Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} lines={4} />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="ไม่สามารถโหลดรายการประเมินได้"
        description={error?.userMessage || 'กรุณาลองใหม่อีกครั้ง หรือติดต่อเจ้าหน้าที่งานวัดผล'}
        onRetry={() => refetch()}
      />
    );
  }

  const remainingDays = getRemainingDays(year?.end_date);
  const yearLabel =
    year?.label ||
    (year?.semester && year?.academic_year
      ? `ภาคเรียนที่ ${year.semester} ปีการศึกษา ${year.academic_year}`
      : year?.name || '-');
  const isPeriodOpen = year ? year.is_open !== false : false;
  const isAllComplete = progress.total > 0 && progress.done === progress.total;

  return (
    <div className="space-y-6">
      {/* 1 & 2: Student Profile Card + Evaluation Period Card */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Student Profile */}
        <Card className="md:col-span-2">
          <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy-800 text-white">
              <User className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-navy-900 sm:text-xl">
                  {student.name || '-'}
                </h1>
                <Badge variant="navy">รหัส {student.student_code || '-'}</Badge>
              </div>
              <dl className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-ink-secondary sm:grid-cols-3">
                <div>
                  <dt className="inline text-ink-muted">ระดับชั้น: </dt>
                  <dd className="inline font-medium text-ink">
                    {student.level || classInfo.grade || '-'}
                  </dd>
                </div>
                <div>
                  <dt className="inline text-ink-muted">ห้อง: </dt>
                  <dd className="inline font-medium text-ink">
                    {student.room || classInfo.room || '-'}
                  </dd>
                </div>
                <div className="sm:col-span-3">
                  <dt className="inline text-ink-muted">แผนกวิชา: </dt>
                  <dd className="inline font-medium text-ink">
                    {student.dept_name || classInfo.dept_name || '-'}
                  </dd>
                </div>
              </dl>
            </div>
          </CardBody>
        </Card>

        {/* Evaluation Period Info */}
        <Card>
          <CardBody className="flex h-full flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-navy-800">
                <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  รอบการประเมิน
                </span>
              </div>
              <Badge variant={isPeriodOpen ? 'success' : 'danger'}>
                {isPeriodOpen ? 'เปิดให้ประเมิน' : 'ปิดรอบแล้ว'}
              </Badge>
            </div>

            <div>
              <p className="text-sm font-semibold text-ink">{yearLabel}</p>
              <p className="mt-1 text-xs text-ink-secondary">
                {year?.start_date || year?.end_date
                  ? `${formatThaiDate(year?.start_date)} – ${formatThaiDate(year?.end_date)}`
                  : 'ช่วงเวลา: ตามประกาศของวิทยาลัย'}
              </p>
            </div>

            {remainingDays !== null && isPeriodOpen && (
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy-800">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {remainingDays === 0 ? 'วันสุดท้ายของการประเมิน' : `เหลือ ${remainingDays} วัน`}
                </span>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* 6: All Completed Banner */}
      {isAllComplete && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-success-200 bg-success-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success-600 text-white">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-success-700">
                  ขอบคุณสำหรับการร่วมประเมินการสอนของครู
                </h2>
                <Badge variant="success">เสร็จสมบูรณ์</Badge>
              </div>
              <p className="mt-0.5 text-xs text-ink-secondary">
                คุณได้ประเมินครบทั้ง {progress.total} รายวิชาในรอบนี้เรียบร้อยแล้ว ความคิดเห็นของคุณมีคุณค่าต่อการพัฒนาการเรียนการสอน
              </p>
            </div>
          </div>
          <Link to="/student/history" className="shrink-0">
            <Button variant="secondary" size="sm">
              ดูประวัติการประเมิน
            </Button>
          </Link>
        </div>
      )}

      {/* 3: Progress Summary */}
      <Card>
        <CardBody className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink">ความคืบหน้าการประเมิน</h2>
              <p className="text-xs text-ink-secondary">
                ประเมินแล้ว <strong className="text-navy-900">{progress.done}</strong> จาก{' '}
                <strong className="text-navy-900">{progress.total}</strong> รายวิชา
              </p>
            </div>
            <span className="text-xl font-bold text-navy-800">{progress.percent}%</span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted"
            role="progressbar"
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="ความคืบหน้าการประเมินรายวิชา"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isAllComplete ? 'bg-success-600' : 'bg-navy-800'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, progress.percent))}%` }}
            />
          </div>
        </CardBody>
      </Card>

      {/* 4: Filter Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="กรองสถานะการประเมิน"
          className="inline-flex rounded-xl border border-border bg-surface-card p-1"
        >
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm cursor-pointer ${
                  active
                    ? 'bg-navy-800 text-white shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {tab.label}{' '}
                <span
                  className={`ml-1 rounded-full px-1.5 py-0.5 text-[11px] ${
                    active ? 'bg-white/20 text-white' : 'bg-surface-muted text-ink-muted'
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อครู รหัส หรือชื่อวิชา..."
              aria-label="ค้นหาชื่อครูหรือรายวิชา"
              className="h-10 w-full rounded-xl border border-border-strong bg-surface-card pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-navy-600 focus:outline-none"
            />
          </div>
          {isPeriodOpen && (
            <Button
              variant="secondary"
              size="md"
              onClick={() => setShowAddModal(true)}
              className="shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              เพิ่มรายวิชาที่เรียนเพิ่มเติม
            </Button>
          )}
        </div>
      </div>

      {/* 5: Subject / Teacher Cards Grid */}
      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="ยังไม่มีรายวิชาให้ประเมิน"
          description="ยังไม่พบข้อมูลรายวิชาที่ลงทะเบียนเรียนในรอบการประเมินปัจจุบัน หากมีข้อสงสัยกรุณาติดต่อเจ้าหน้าที่งานวัดผล"
        />
      ) : filteredSubjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="ไม่พบรายวิชาที่ตรงกับเงื่อนไข"
          description="ลองเปลี่ยนคำค้นหาหรือเลือกแท็บสถานะอื่น"
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setStatusFilter('all');
                setSearchQuery('');
              }}
            >
              ล้างตัวกรองทั้งหมด
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSubjects.map((item) => {
            const isDone = Boolean(item.done);
            const evalId = encodeEvalId(item.teacher_id, item.subject_code);
            const submittedDate = item.done?.submitted_at || item.done?.created_at;

            return (
              <Card
                key={`${item.teacher_id}-${item.subject_code}`}
                className="flex flex-col justify-between transition-shadow hover:shadow-[var(--shadow-elevated)]"
              >
                <CardBody className="flex flex-1 flex-col gap-4">
                  {/* Top row: Teacher avatar & status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          isDone
                            ? 'bg-success-50 text-success-700 border border-success-200'
                            : 'bg-navy-50 text-navy-800 border border-navy-200'
                        }`}
                        aria-hidden="true"
                      >
                        {getTeacherInitials(item.teacher_name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-navy-900">
                          {item.teacher_name || '-'}
                        </h3>
                        <p className="truncate text-xs text-ink-muted">
                          {[item.teacher_position, item.dept_name].filter(Boolean).join(' · ') || '-'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Subject Info */}
                  <div className="rounded-lg border border-border bg-surface/70 p-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-navy-700">
                        {item.subject_code || '-'}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {item.credits || '-'}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-ink leading-snug">
                      {item.subject_name || '-'}
                    </p>
                  </div>

                  {/* Status + Action */}
                  <div className="mt-auto flex flex-col gap-3 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {isDone ? (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          ประเมินแล้ว
                        </Badge>
                      ) : (
                        <Badge variant="warning">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          ยังไม่ประเมิน
                        </Badge>
                      )}
                      {isDone && (
                        <span className="text-xs text-ink-muted">
                          {submittedDate ? formatThaiDate(submittedDate) : '-'}
                        </span>
                      )}
                    </div>

                    <Link to={`/student/evaluate/${evalId}`} className="w-full">
                      <Button
                        variant={isDone ? 'secondary' : 'primary'}
                        className="w-full"
                        size="md"
                      >
                        {isDone ? (
                          <>
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            ดูผลที่ส่งแล้ว
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4" aria-hidden="true" />
                            เริ่มประเมิน
                          </>
                        )}
                      </Button>
                    </Link>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      {/* Subtle institutional note */}
      <div className="flex items-center justify-center gap-2 text-xs text-ink-muted pt-2">
        <GraduationCap className="h-4 w-4" aria-hidden="true" />
        <span>ข้อมูลการประเมินของนักเรียน/นักศึกษาจะถูกเก็บเป็นความลับ ไม่ระบุตัวตนผู้ประเมินต่อครูผู้สอน</span>
      </div>

      {/* Add Extra Subject Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="เพิ่มรายวิชาที่เรียนเพิ่มเติม"
        description="ค้นหาและเลือกรายวิชาที่เรียนเพิ่มเติมแต่ไม่ปรากฏในตารางเรียนอัตโนมัติ"
        maxWidth="max-w-xl"
        footer={
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={extraSearch}
              onChange={(e) => setExtraSearch(e.target.value)}
              placeholder="ค้นหาด้วยรหัสวิชา ชื่อรายวิชา หรือชื่อครูผู้สอน..."
              aria-label="ค้นหารายวิชาเพิ่มเติม"
              className="h-10 w-full rounded-xl border border-border-strong bg-white pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-navy-600 focus:outline-none"
            />
          </div>

          {extraQuery.isLoading ? (
            <CardSkeleton lines={3} />
          ) : extraQuery.isError ? (
            <ErrorState
              title="ไม่สามารถโหลดรายวิชาเพิ่มเติมได้"
              description={extraQuery.error?.userMessage}
              onRetry={() => extraQuery.refetch()}
            />
          ) : (extraQuery.data?.choices || []).length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="ไม่พบรายวิชาเพิ่มเติม"
              description="ลองเปลี่ยนคำค้นหา หรือรายวิชาทั้งหมดอาจอยู่ในรายการหลักของคุณแล้ว"
            />
          ) : (
            <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
              {(extraQuery.data?.choices || []).map((choice) => {
                const evalId = encodeEvalId(choice.teacher_id, choice.subject_code);
                return (
                  <div
                    key={`${choice.teacher_id}-${choice.subject_code}`}
                    className="flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center sm:justify-between bg-white hover:bg-surface/60"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-navy-700">
                        {choice.subject_code}
                      </p>
                      <p className="text-sm font-semibold text-ink">{choice.subject_name}</p>
                      <p className="text-xs text-ink-secondary">{choice.teacher_name}</p>
                      {choice.mismatch?.bad && (
                        <p className="mt-1 text-[11px] text-warning-700">
                          * {choice.mismatch.note}
                        </p>
                      )}
                    </div>
                    <Link
                      to={`/student/evaluate/${evalId}`}
                      onClick={() => setShowAddModal(false)}
                      className="shrink-0"
                    >
                      <Button variant="primary" size="sm">
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        ประเมินวิชานี้
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
