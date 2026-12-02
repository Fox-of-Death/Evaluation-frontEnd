import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  FolderTree,
  ListChecks,
  Users,
} from 'lucide-react';
import { getEvalReport } from '../../api/reportEval';
import { getAdminSettings } from '../../api/adminEval';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { ScoreLineChart } from '../../components/charts/ScoreLineChart';
import { formatNumber, formatPercent, formatScore } from '../../utils/format';
import { getScoreLevel } from '../../utils/scoreLevel';

export function AdminDashboardPage() {
  const { role } = useAuth();
  const isAdmin = role === 'admin';
  const [dailyMetric, setDailyMetric] = useState('count');
  const [showDailyTable, setShowDailyTable] = useState(false);

  const reportQuery = useQuery({
    queryKey: ['admin', 'dashboard', 'report'],
    queryFn: () => getEvalReport(),
  });

  const settingsQuery = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: getAdminSettings,
    enabled: isAdmin,
  });

  if (reportQuery.isLoading || (isAdmin && settingsQuery.isLoading)) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} lines={2} />
          ))}
        </div>
        <CardSkeleton lines={6} />
      </div>
    );
  }

  if (reportQuery.isError) {
    return (
      <ErrorState
        title="ไม่สามารถโหลดข้อมูลภาพรวมระบบได้"
        description={reportQuery.error?.userMessage}
        onRetry={() => reportQuery.refetch()}
      />
    );
  }

  const report = reportQuery.data || {};
  const summary = report.summary || {};
  const rows = report.rows || [];
  const dailyData = report.trends?.daily_responses || [];
  const settings = settingsQuery.data?.settings || {};
  const isEvalOpen = isAdmin ? String(settings.student_evaluation_enabled) === '1' : true;

  const uniqueTeachers =
    summary.total_teachers ?? new Set(rows.map((r) => r.teacher_id)).size;
  const scoreLevel = getScoreLevel(summary.overall_avg);

  const topTeachers = [...rows]
    .sort((a, b) => Number(b.avg_score) - Number(a.avg_score))
    .slice(0, 5);

  const kpis = [
    {
      label: 'จำนวนการส่งประเมินทั้งหมด',
      value: formatNumber(summary.total_responses || 0),
      sub: summary.response_rate
        ? `อัตราการตอบสะสม ${formatPercent(summary.response_rate)}`
        : 'รายการประเมินในรอบนี้',
      icon: Users,
    },
    {
      label: 'ครู / รายวิชาที่ถูกประเมิน',
      value: `${formatNumber(uniqueTeachers)} คน`,
      sub: `${formatNumber(summary.total_subjects || 0)} รายวิชา`,
      icon: BookOpen,
    },
    {
      label: 'คะแนนเฉลี่ยรวมทั้งวิทยาลัย',
      value: formatScore(summary.overall_avg),
      sub: `ระดับผล: ${scoreLevel.level}`,
      badge: scoreLevel,
      icon: Award,
    },
    {
      label: 'สถานะรอบการประเมิน',
      value: isEvalOpen ? 'เปิดให้ประเมิน' : 'ปิดรอบการประเมิน',
      sub: isEvalOpen ? 'นักเรียนเข้าทำแบบประเมินได้ปกติ' : 'ปิดรับแบบประเมินชั่วคราว',
      icon: CalendarClock,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">ภาพรวมระบบประเมินการสอน</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            สรุปสถิติการประเมินสมรรถนะครูและแนวโน้มการตอบแบบประเมินรายวันในรอบปัจจุบัน
          </p>
        </div>
        <Link to="/admin/reports">
          <Button variant="primary" size="md">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            ดูรายงานและกราฟแนวโน้มทั้งหมด
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardBody className="flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-ink-secondary">{kpi.label}</span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-2xl font-bold text-navy-900">{kpi.value}</p>
                    {kpi.badge && <Badge variant={kpi.badge.variant}>{kpi.badge.level}</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">{kpi.sub}</p>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* d) Daily Response Line Chart */}
      <Card>
        <CardHeader
          title="แนวโน้มจำนวนผู้ตอบและอัตราการตอบรายวัน (รอบประเมินปัจจุบัน)"
          description="ติดตามความคืบหน้าการส่งแบบประเมินของนักศึกษาในแต่ละวัน"
          action={
            <div className="inline-flex rounded-lg border border-border bg-surface-muted p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setDailyMetric('count')}
                className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                  dailyMetric === 'count'
                    ? 'bg-navy-800 text-white'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                จำนวนผู้ตอบรายวัน
              </button>
              <button
                type="button"
                onClick={() => setDailyMetric('percent')}
                className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                  dailyMetric === 'percent'
                    ? 'bg-navy-800 text-white'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                อัตราการตอบสะสม (%)
              </button>
            </div>
          }
        />
        <CardBody className="space-y-4">
          <ScoreLineChart
            data={dailyData}
            xKey="date_label"
            mode={dailyMetric}
            showReferenceLine={false}
            series={
              dailyMetric === 'count'
                ? [{ key: 'daily_count', label: 'จำนวนผู้ส่งแบบประเมินรายวัน (คน)', color: '#1b365d' }]
                : [{ key: 'cumulative_rate', label: 'อัตราการตอบสะสม (%)', color: '#16a34a' }]
            }
            height={290}
            emptyMessage="ยังไม่มีข้อมูลสถิติรายวันในรอบนี้"
          />

          {dailyData.length > 0 && (
            <div className="border-t border-border pt-3">
              <button
                type="button"
                onClick={() => setShowDailyTable((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 hover:text-navy-900 cursor-pointer"
              >
                {showDailyTable ? (
                  <>
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ซ่อนตารางข้อมูลรายวัน
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    แสดงตารางข้อมูลสรุปรายวัน ({dailyData.length} วัน)
                  </>
                )}
              </button>

              {showDailyTable && (
                <div className="mt-3 overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-surface-muted/70 font-semibold text-ink-secondary">
                      <tr>
                        <th className="px-3 py-2">วันที่</th>
                        <th className="px-3 py-2 text-right">ผู้ส่งประเมินรายวัน (คน)</th>
                        <th className="px-3 py-2 text-right">อัตราการตอบสะสม</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {dailyData.map((d) => (
                        <tr key={d.date_label}>
                          <td className="px-3 py-2 font-medium text-ink">{d.date_label}</td>
                          <td className="px-3 py-2 text-right">{formatNumber(d.daily_count)}</td>
                          <td className="px-3 py-2 text-right font-semibold text-navy-800">
                            {formatPercent(d.cumulative_rate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Top 5 Teachers */}
      <Card>
        <CardHeader
          title="ครูและรายวิชาที่ได้คะแนนเฉลี่ยสูงสุด 5 อันดับแรก"
          action={
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:text-navy-900"
            >
              ดูรายงานทั้งหมด
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />
        <div className="divide-y divide-border">
          {topTeachers.length === 0 ? (
            <div className="p-5 text-sm text-ink-muted">ยังไม่มีข้อมูลการประเมิน</div>
          ) : (
            topTeachers.map((row, index) => (
              <div
                key={`${row.teacher_id}-${row.subject_code}`}
                className="flex items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-50 text-xs font-bold text-navy-800">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{row.teacher_name}</p>
                    <p className="truncate text-xs text-ink-muted">
                      {row.subject_code} {row.subject_name} · {row.dept_name || '-'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-bold text-navy-900">
                    {formatScore(row.avg_score)}
                  </span>
                  <Badge variant={getScoreLevel(row.avg_score).variant}>
                    {getScoreLevel(row.avg_score).level}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Admin-only Quick Actions (strictly hidden for Executive/head) */}
      {isAdmin && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Link to="/admin/categories">
            <Card className="h-full transition-shadow hover:shadow-[var(--shadow-elevated)]">
              <CardBody className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                  <FolderTree className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-navy-900">จัดการหมวดหมู่การประเมิน</p>
                  <p className="text-xs text-ink-secondary">เพิ่ม แก้ไข เปิด-ปิดด้านการประเมิน</p>
                </div>
              </CardBody>
            </Card>
          </Link>

          <Link to="/admin/questions">
            <Card className="h-full transition-shadow hover:shadow-[var(--shadow-elevated)]">
              <CardBody className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                  <ListChecks className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-navy-900">จัดการข้อคำถาม</p>
                  <p className="text-xs text-ink-secondary">เพิ่ม แก้ไข หรือปิดใช้งานข้อคำถาม</p>
                </div>
              </CardBody>
            </Card>
          </Link>

          <Link to="/admin/periods">
            <Card className="h-full transition-shadow hover:shadow-[var(--shadow-elevated)]">
              <CardBody className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                  <CalendarClock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-navy-900">ตั้งค่ารอบการประเมิน</p>
                  <p className="text-xs text-ink-secondary">เปิด-ปิดระบบและเลือกภาคเรียนที่ใช้งาน</p>
                </div>
              </CardBody>
            </Card>
          </Link>
        </div>
      )}
    </div>
  );
}
