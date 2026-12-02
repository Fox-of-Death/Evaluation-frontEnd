import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  Building2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Info,
  Layers,
  MessageSquareText,
  Percent,
  Printer,
  Search,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { getEvalReport, getEvalReportDetail } from '../../api/reportEval';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { CardSkeleton, TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { ScoreLineChart } from '../../components/charts/ScoreLineChart';
import { getScoreLevel } from '../../utils/scoreLevel';
import { formatNumber, formatPercent, formatScore } from '../../utils/format';
import { exportToCsv } from '../../utils/exportCsv';

const CHART_VIEWS = [
  { key: 'teacher_trend', label: 'แนวโน้มรายครู', icon: TrendingUp },
  { key: 'dept_trend', label: 'เปรียบเทียบแผนกวิชา', icon: Building2 },
  { key: 'aspect_compare', label: 'รายหมวดคำถามในรอบเดียว', icon: Layers },
];

function shortenAspect(name) {
  if (!name) return '-';
  return String(name).replace(/^ด้านที่\s*\d+\s*/, '');
}

export function ReportsPage() {
  const [yearId, setYearId] = useState('');
  const [deptId, setDeptId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [chartView, setChartView] = useState('teacher_trend');
  const [selectedTrendTeacherId, setSelectedTrendTeacherId] = useState('');
  const [compareTeacherIds, setCompareTeacherIds] = useState([]);
  const [showChartTable, setShowChartTable] = useState(false);
  const [selectedTeacherRow, setSelectedTeacherRow] = useState(null);

  const reportQuery = useQuery({
    queryKey: ['reports', 'evaluation', yearId, deptId, searchQuery],
    queryFn: () =>
      getEvalReport({
        ...(yearId ? { year_id: yearId } : {}),
        ...(deptId ? { dept_id: deptId } : {}),
        ...(searchQuery.trim() ? { q: searchQuery.trim() } : {}),
      }),
  });

  const detailQuery = useQuery({
    queryKey: [
      'reports',
      'evaluation',
      'detail',
      selectedTeacherRow?.teacher_id,
      selectedTeacherRow?.subject_code,
      reportQuery.data?.selected_year_id,
    ],
    queryFn: () =>
      getEvalReportDetail(
        selectedTeacherRow.teacher_id,
        selectedTeacherRow.subject_code,
        reportQuery.data?.selected_year_id
      ),
    enabled: Boolean(selectedTeacherRow),
  });

  const report = reportQuery.data || {};
  const years = report.years || [];
  const departments = report.departments || [];
  const rows = report.rows || [];
  const aspectAverages = report.aspect_averages || [];
  const summary = report.summary || {};
  const trends = report.trends || null;

  const hasMultiTerms = Boolean(trends?.terms && trends.terms.length > 1);

  // Auto-switch to single-term aspect comparison when only 1 term exists
  useEffect(() => {
    if (reportQuery.data && !hasMultiTerms && chartView !== 'aspect_compare') {
      setChartView('aspect_compare');
    }
  }, [reportQuery.data, hasMultiTerms, chartView]);

  // Unique teachers from filtered rows
  const uniqueTeachers = useMemo(() => {
    const map = new Map();
    for (const r of rows) {
      if (!map.has(r.teacher_id)) {
        map.set(r.teacher_id, r);
      }
    }
    return Array.from(map.values());
  }, [rows]);

  // Initialize default teacher selection for View A and View C
  useEffect(() => {
    if (uniqueTeachers.length > 0) {
      if (
        !selectedTrendTeacherId ||
        !uniqueTeachers.some((t) => String(t.teacher_id) === String(selectedTrendTeacherId))
      ) {
        setSelectedTrendTeacherId(String(uniqueTeachers[0].teacher_id));
      }
      setCompareTeacherIds((prev) => {
        const valid = prev.filter((id) =>
          uniqueTeachers.some((t) => String(t.teacher_id) === String(id))
        );
        if (valid.length > 0) return valid;
        return uniqueTeachers.slice(0, Math.min(3, uniqueTeachers.length)).map((t) => String(t.teacher_id));
      });
    }
  }, [uniqueTeachers, selectedTrendTeacherId]);

  const rankedRows = useMemo(
    () => [...rows].sort((a, b) => Number(b.avg_score) - Number(a.avg_score)),
    [rows]
  );

  // View A data: Teacher Trend across terms
  const teacherTrendData = useMemo(() => {
    if (!trends?.teacher_trends || !selectedTrendTeacherId) return [];
    return trends.teacher_trends[selectedTrendTeacherId] || [];
  }, [trends, selectedTrendTeacherId]);

  const teacherTrendSeries = useMemo(() => {
    const aspectLabels = aspectAverages.map((a) => shortenAspect(a.name));
    return [
      { key: 'overall', label: 'คะแนนเฉลี่ยรวมของครู', color: '#1b365d', strokeDasharray: '' },
      { key: 'dept_avg', label: 'ค่าเฉลี่ยแผนกวิชา', color: '#64748b', strokeDasharray: '6 4' },
      { key: 'aspect_1', label: aspectLabels[0] || 'ด้านที่ 1', color: '#2563eb', strokeDasharray: '2 3' },
      { key: 'aspect_2', label: aspectLabels[1] || 'ด้านที่ 2', color: '#16a34a', strokeDasharray: '8 3 2 3' },
      { key: 'aspect_3', label: aspectLabels[2] || 'ด้านที่ 3', color: '#d97706', strokeDasharray: '4 2' },
      { key: 'aspect_4', label: aspectLabels[3] || 'ด้านที่ 4', color: '#7c3aed', strokeDasharray: '10 4' },
    ];
  }, [aspectAverages]);

  // View B data: Department Trend across terms
  const deptTrendData = trends?.department_trends || [];
  const deptTrendSeries = useMemo(() => {
    const activeDepts = deptId
      ? departments.filter((d) => String(d.id) === String(deptId))
      : departments;
    return activeDepts.map((d) => ({
      key: `dept_${d.id}`,
      label: d.name.replace(/^แผนกวิชา/, ''),
    }));
  }, [departments, deptId]);

  // View C data: Single-term Aspect Comparison (up to 3 teachers)
  const aspectCompareData = useMemo(() => {
    const selectedTeachers = uniqueTeachers.filter((t) =>
      compareTeacherIds.includes(String(t.teacher_id))
    );
    return aspectAverages.map((aspect, aIdx) => {
      const point = {
        aspect_label: shortenAspect(aspect.name),
        aspect_full: aspect.name,
        college_avg: Number(aspect.avg_score) || 0,
      };
      for (const t of selectedTeachers) {
        point[`t_${t.teacher_id}`] = Number(t.aspect_scores?.[aIdx] ?? t.avg_score) || 0;
      }
      return point;
    });
  }, [aspectAverages, uniqueTeachers, compareTeacherIds]);

  const aspectCompareSeries = useMemo(() => {
    const selectedTeachers = uniqueTeachers.filter((t) =>
      compareTeacherIds.includes(String(t.teacher_id))
    );
    return [
      ...selectedTeachers.map((t) => ({
        key: `t_${t.teacher_id}`,
        label: t.teacher_name,
      })),
      { key: 'college_avg', label: 'ค่าเฉลี่ยรวมทุกแผนก', color: '#64748b', strokeDasharray: '5 4' },
    ];
  }, [uniqueTeachers, compareTeacherIds]);

  // Teacher Detail Modal chart data
  const detailLineData = useMemo(() => {
    if (detailQuery.data?.teacher_trend?.length > 1) {
      return {
        isTrend: true,
        data: detailQuery.data.teacher_trend,
        xKey: 'term',
        series: [
          { key: 'overall', label: 'คะแนนเฉลี่ยรวม', color: '#1b365d', strokeDasharray: '' },
          { key: 'dept_avg', label: 'ค่าเฉลี่ยแผนก', color: '#64748b', strokeDasharray: '6 4' },
        ],
      };
    }
    const stats = detailQuery.data?.question_stats || [];
    const map = new Map();
    for (const q of stats) {
      const entry = map.get(q.aspect_id) || { name: shortenAspect(q.aspect_name), sum: 0, count: 0 };
      entry.sum += Number(q.avg_score) || 0;
      entry.count += 1;
      map.set(q.aspect_id, entry);
    }
    return {
      isTrend: false,
      data: Array.from(map.values()).map((a) => ({
        aspect: a.name,
        avg: a.count ? Number((a.sum / a.count).toFixed(2)) : 0,
      })),
      xKey: 'aspect',
      series: [{ key: 'avg', label: 'คะแนนเฉลี่ยรายด้าน', color: '#1b365d', strokeDasharray: '' }],
    };
  }, [detailQuery.data]);

  function toggleCompareTeacher(tid) {
    const strId = String(tid);
    setCompareTeacherIds((prev) => {
      if (prev.includes(strId)) {
        return prev.length > 1 ? prev.filter((x) => x !== strId) : prev;
      }
      if (prev.length >= 3) return prev;
      return [...prev, strId];
    });
  }

  function handleExportCsv() {
    const headers = [
      'อันดับ',
      'ชื่อ-สกุล ครูผู้สอน',
      'แผนกวิชา',
      'รหัสวิชา',
      'ชื่อรายวิชา',
      'จำนวนผู้ประเมิน',
      'คะแนนเฉลี่ย',
      'ระดับผลการประเมิน',
    ];
    const dataRows = rankedRows.map((r, idx) => [
      idx + 1,
      r.teacher_name || '-',
      r.dept_name || '-',
      r.subject_code || '-',
      r.subject_name || '-',
      r.n_students || 0,
      formatScore(r.avg_score),
      getScoreLevel(r.avg_score).level,
    ]);
    exportToCsv(`teacher-evaluation-report-${report.selected_year_id || 'all'}.csv`, headers, dataRows);
  }

  const uniqueTeachersCount =
    summary.total_teachers ?? new Set(rows.map((r) => r.teacher_id)).size;
  const overallLevel = getScoreLevel(summary.overall_avg);

  const activeTableRows =
    chartView === 'teacher_trend'
      ? teacherTrendData
      : chartView === 'dept_trend'
        ? deptTrendData
        : aspectCompareData;

  const activeTableSeries =
    chartView === 'teacher_trend'
      ? teacherTrendSeries
      : chartView === 'dept_trend'
        ? deptTrendSeries
        : aspectCompareSeries;

  const activeXKey =
    chartView === 'aspect_compare' ? 'aspect_label' : 'term';

  return (
    <div className="space-y-6">
      {/* Header + Export & Print */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">
            รายงานผลการประเมินการสอนของครู
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            กราฟเส้นวิเคราะห์แนวโน้มรายครู เปรียบเทียบแผนกวิชา รายหมวดคำถาม และข้อเสนอแนะแบบไม่ระบุตัวตน
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            พิมพ์รายงาน
          </Button>
          <Button
            variant="primary"
            onClick={handleExportCsv}
            disabled={rankedRows.length === 0}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            ส่งออก CSV / Excel
          </Button>
        </div>
      </div>

      {/* Filters (hidden in print) */}
      <Card className="print:hidden">
        <CardBody className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="report-year" className="block text-xs font-semibold text-ink-secondary">
              ปีการศึกษา / ภาคเรียน
            </label>
            <select
              id="report-year"
              value={yearId}
              onChange={(e) => setYearId(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink focus:border-navy-600 focus:outline-none"
            >
              <option value="">ภาคเรียนปัจจุบัน</option>
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.name || `ภาคเรียนที่ ${y.semester} ปีการศึกษา ${y.year}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-dept" className="block text-xs font-semibold text-ink-secondary">
              แผนกวิชา
            </label>
            <select
              id="report-dept"
              value={deptId}
              onChange={(e) => setDeptId(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink focus:border-navy-600 focus:outline-none"
            >
              <option value="">ทุกแผนกวิชา</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-search" className="block text-xs font-semibold text-ink-secondary">
              ค้นหาครู / รหัสหรือชื่อรายวิชา
            </label>
            <div className="relative mt-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="report-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="พิมพ์ชื่อครูหรือรายวิชา..."
                className="h-10 w-full rounded-xl border border-border-strong bg-white pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-navy-600 focus:outline-none"
              />
            </div>
          </div>
        </CardBody>
      </Card>

      {reportQuery.isLoading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} lines={2} />
            ))}
          </div>
          <TableSkeleton rows={5} cols={6} />
        </div>
      ) : reportQuery.isError ? (
        <ErrorState
          title="ไม่สามารถโหลดรายงานผลการประเมินได้"
          description={reportQuery.error?.userMessage}
          onRetry={() => reportQuery.refetch()}
        />
      ) : (
        <>
          {/* KPI Overview */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardBody className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-ink-secondary">จำนวนผู้ประเมิน (ครั้ง)</p>
                  <p className="mt-1 text-2xl font-bold text-navy-900">
                    {formatNumber(summary.total_responses || 0)}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-ink-secondary">ครู / รายวิชาที่ถูกประเมิน</p>
                  <p className="mt-1 text-2xl font-bold text-navy-900">
                    {formatNumber(uniqueTeachersCount)} คน
                  </p>
                  <p className="text-xs text-ink-muted">
                    {formatNumber(summary.total_subjects || 0)} รายวิชา
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                  <Trophy className="h-5 w-5" aria-hidden="true" />
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-ink-secondary">คะแนนเฉลี่ยรวม</p>
                  <div className="mt-1 flex items-center gap-2">
                    <p className="text-2xl font-bold text-navy-900">
                      {formatScore(summary.overall_avg)}
                    </p>
                    <Badge variant={overallLevel.variant}>{overallLevel.level}</Badge>
                  </div>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-ink-secondary">อัตราการตอบแบบประเมิน</p>
                  <p className="mt-1 text-2xl font-bold text-navy-900">
                    {summary.response_rate ? formatPercent(summary.response_rate) : '-'}
                  </p>
                  <p className="text-xs text-ink-muted">เทียบกับผู้เรียนที่ลงทะเบียน</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                  <Percent className="h-5 w-5" aria-hidden="true" />
                </div>
              </CardBody>
            </Card>
          </div>

          {rows.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="ไม่พบข้อมูลรายงานตามเงื่อนไขที่เลือก"
              description="ลองเปลี่ยนปีการศึกษา แผนกวิชา หรือล้างคำค้นหา"
            />
          ) : (
            <>
              {/* Unified Line Chart Section (Views a, b, c) */}
              <Card>
                <CardHeader
                  title="กราฟเส้นวิเคราะห์ผลการประเมิน (แกน Y: 1–5 คะแนน)"
                  description="คลิกที่คำอธิบายเส้นด้านบนเพื่อซ่อนหรือแสดงเส้นข้อมูลแต่ละชุด"
                  action={
                    <div
                      role="tablist"
                      aria-label="เลือกมุมมองกราฟเส้น"
                      className="inline-flex flex-wrap rounded-xl border border-border bg-surface-muted p-1 print:hidden"
                    >
                      {CHART_VIEWS.map((tab) => {
                        const Icon = tab.icon;
                        const active = chartView === tab.key;
                        const disabled = !hasMultiTerms && tab.key !== 'aspect_compare';
                        return (
                          <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            disabled={disabled}
                            onClick={() => setChartView(tab.key)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              active
                                ? 'bg-navy-800 text-white shadow-xs'
                                : 'text-ink-secondary hover:text-ink'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  }
                />

                <CardBody className="space-y-4">
                  {/* Single-term auto-fallback notice */}
                  {!hasMultiTerms && (
                    <div className="flex items-start gap-2 rounded-xl border border-info-200 bg-info-50 px-3.5 py-2.5 text-xs text-info-700">
                      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        ขณะนี้มีข้อมูลเพียง 1 รอบการประเมิน ระบบจึงสลับมาแสดงมุมมองเปรียบเทียบรายหมวดคำถามในรอบเดียวโดยอัตโนมัติ
                      </span>
                    </div>
                  )}

                  {/* Contextual Controls per View */}
                  {chartView === 'teacher_trend' && hasMultiTerms && (
                    <div className="flex flex-wrap items-center gap-3 print:hidden">
                      <label htmlFor="trend-teacher-select" className="text-xs font-semibold text-ink-secondary">
                        เลือกครูผู้สอน:
                      </label>
                      <select
                        id="trend-teacher-select"
                        value={selectedTrendTeacherId}
                        onChange={(e) => setSelectedTrendTeacherId(e.target.value)}
                        className="h-9 rounded-lg border border-border-strong bg-white px-3 text-sm text-ink focus:border-navy-600 focus:outline-none"
                      >
                        {uniqueTeachers.map((t) => (
                          <option key={t.teacher_id} value={t.teacher_id}>
                            {t.teacher_name} ({t.dept_name || '-'})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {chartView === 'aspect_compare' && (
                    <div className="space-y-2 print:hidden">
                      <p className="text-xs font-semibold text-ink-secondary">
                        เลือกครูเพื่อเปรียบเทียบรายด้าน (เลือกได้สูงสุด 3 คน — เลือกแล้ว {compareTeacherIds.length}/3):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {uniqueTeachers.map((t) => {
                          const checked = compareTeacherIds.includes(String(t.teacher_id));
                          const atLimit = !checked && compareTeacherIds.length >= 3;
                          return (
                            <button
                              key={t.teacher_id}
                              type="button"
                              disabled={atLimit}
                              onClick={() => toggleCompareTeacher(t.teacher_id)}
                              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                checked
                                  ? 'border-navy-800 bg-navy-800 text-white'
                                  : 'border-border-strong bg-white text-ink-secondary hover:border-navy-500'
                              }`}
                            >
                              {t.teacher_name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* LineChart Render */}
                  {chartView === 'teacher_trend' && hasMultiTerms && (
                    <ScoreLineChart
                      data={teacherTrendData}
                      xKey="term"
                      series={teacherTrendSeries}
                      mode="score"
                      showReferenceLine
                      referenceValue={3.0}
                      referenceLabel="เกณฑ์ 3.00"
                      height={340}
                    />
                  )}

                  {chartView === 'dept_trend' && hasMultiTerms && (
                    <ScoreLineChart
                      data={deptTrendData}
                      xKey="term"
                      series={deptTrendSeries}
                      mode="score"
                      showReferenceLine
                      referenceValue={3.0}
                      referenceLabel="เกณฑ์ 3.00"
                      height={340}
                    />
                  )}

                  {chartView === 'aspect_compare' && (
                    <ScoreLineChart
                      data={aspectCompareData}
                      xKey="aspect_label"
                      series={aspectCompareSeries}
                      mode="score"
                      showReferenceLine
                      referenceValue={3.0}
                      referenceLabel="เกณฑ์ 3.00"
                      height={340}
                    />
                  )}

                  {/* Collapsible Summary Data Table under Chart */}
                  {activeTableRows.length > 0 && (
                    <div className="border-t border-border pt-3">
                      <button
                        type="button"
                        onClick={() => setShowChartTable((v) => !v)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 hover:text-navy-900 cursor-pointer print:hidden"
                      >
                        {showChartTable ? (
                          <>
                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                            ซ่อนตารางข้อมูลประกอบกราฟ
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            แสดงตารางข้อมูลสรุปใต้กราฟ
                          </>
                        )}
                      </button>

                      {showChartTable && (
                        <div className="mt-3 overflow-x-auto rounded-lg border border-border">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-border bg-surface-muted/70 font-semibold text-ink-secondary">
                              <tr>
                                <th className="px-3 py-2">
                                  {chartView === 'aspect_compare' ? 'ด้านการประเมิน' : 'ภาคเรียน'}
                                </th>
                                {activeTableSeries.map((s) => (
                                  <th key={s.key} className="px-3 py-2 text-right whitespace-nowrap">
                                    {s.label}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {activeTableRows.map((row, idx) => (
                                <tr key={idx}>
                                  <td className="px-3 py-2 font-medium text-ink">
                                    {row[activeXKey]}
                                  </td>
                                  {activeTableSeries.map((s) => (
                                    <td key={s.key} className="px-3 py-2 text-right font-semibold text-navy-900">
                                      {row[s.key] !== undefined ? formatScore(row[s.key]) : '-'}
                                    </td>
                                  ))}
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

              {/* Teacher Ranking Table */}
              <Card className="overflow-hidden">
                <CardHeader
                  title="ตารางสรุปและจัดอันดับผลการประเมินรายครู-รายวิชา"
                  description="คลิกดูรายครูเพื่อตรวจสอบกราฟแนวโน้ม คะแนนรายข้อ และข้อเสนอแนะของผู้เรียน"
                />
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-surface-muted/70 text-xs font-semibold text-ink-secondary">
                      <tr>
                        <th className="px-4 py-3.5 w-14 text-center">อันดับ</th>
                        <th className="px-4 py-3.5">ครูผู้สอน / แผนกวิชา</th>
                        <th className="px-4 py-3.5">รหัส - รายวิชา</th>
                        <th className="px-4 py-3.5 text-center">ผู้ประเมิน</th>
                        <th className="px-4 py-3.5 text-center">คะแนนเฉลี่ย</th>
                        <th className="px-4 py-3.5 text-center">ระดับผล</th>
                        <th className="px-4 py-3.5 text-right print:hidden">รายละเอียด</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {rankedRows.map((row, idx) => {
                        const lvl = getScoreLevel(row.avg_score);
                        return (
                          <tr
                            key={`${row.teacher_id}-${row.subject_code}`}
                            className="hover:bg-surface/60"
                          >
                            <td className="px-4 py-3.5 text-center font-bold text-navy-800">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-semibold text-ink">{row.teacher_name || '-'}</p>
                              <p className="text-xs text-ink-muted">{row.dept_name || '-'}</p>
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-mono text-xs font-semibold text-navy-700">
                                {row.subject_code || '-'}
                              </p>
                              <p className="text-sm text-ink">{row.subject_name || '-'}</p>
                            </td>
                            <td className="px-4 py-3.5 text-center text-ink-secondary">
                              {formatNumber(row.n_students)} คน
                            </td>
                            <td className="px-4 py-3.5 text-center font-bold text-navy-900">
                              {formatScore(row.avg_score)}
                            </td>
                            <td className="px-4 py-3.5 text-center">
                              <Badge variant={lvl.variant}>{lvl.level}</Badge>
                            </td>
                            <td className="px-4 py-3.5 text-right whitespace-nowrap print:hidden">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setSelectedTeacherRow(row)}
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                ดูรายครู
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </>
      )}

      {/* Teacher Detail Modal (LineChart + Question Stats + Anonymous Comments) */}
      <Modal
        isOpen={Boolean(selectedTeacherRow)}
        onClose={() => setSelectedTeacherRow(null)}
        title={selectedTeacherRow?.teacher_name || 'รายละเอียดผลการประเมินรายครู'}
        description={
          selectedTeacherRow
            ? `${selectedTeacherRow.subject_code} ${selectedTeacherRow.subject_name} · ${selectedTeacherRow.dept_name || '-'}`
            : ''
        }
        maxWidth="max-w-3xl"
        footer={
          <Button variant="secondary" onClick={() => setSelectedTeacherRow(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {detailQuery.isLoading ? (
          <CardSkeleton lines={6} />
        ) : detailQuery.isError ? (
          <ErrorState
            title="ไม่สามารถโหลดรายละเอียดรายครูได้"
            description={detailQuery.error?.userMessage}
            onRetry={() => detailQuery.refetch()}
          />
        ) : detailQuery.data ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-navy-50 px-4 py-3">
              <div>
                <p className="text-xs text-ink-muted">จำนวนผู้ประเมินในรายวิชานี้</p>
                <p className="text-base font-bold text-navy-900">
                  {formatNumber(detailQuery.data.n_students)} คน
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-ink-secondary">คะแนนเฉลี่ยรวม:</span>
                <span className="text-xl font-bold text-navy-900">
                  {formatScore(detailQuery.data.avg_score)}
                </span>
                <Badge variant={getScoreLevel(detailQuery.data.avg_score).variant}>
                  {getScoreLevel(detailQuery.data.avg_score).level}
                </Badge>
              </div>
            </div>

            <div className="rounded-xl border border-border p-4">
              <h3 className="text-sm font-semibold text-navy-900 mb-3">
                {detailLineData.isTrend
                  ? 'แนวโน้มคะแนนเฉลี่ยรายภาคเรียนเทียบกับแผนกวิชา'
                  : 'คะแนนเฉลี่ยแยกตามด้านการประเมิน'}
              </h3>
              <ScoreLineChart
                data={detailLineData.data}
                xKey={detailLineData.xKey}
                series={detailLineData.series}
                mode="score"
                height={240}
              />
            </div>

            <div className="rounded-xl border border-border overflow-hidden">
              <div className="bg-surface-muted/70 px-4 py-2.5 text-xs font-semibold text-navy-900">
                คะแนนเฉลี่ยรายข้อคำถาม
              </div>
              <div className="divide-y divide-border max-h-60 overflow-y-auto">
                {(detailQuery.data.question_stats || []).map((q, idx) => (
                  <div
                    key={q.question_id}
                    className="flex items-start justify-between gap-3 px-4 py-2.5 text-sm"
                  >
                    <p className="text-ink-secondary">
                      <span className="mr-1.5 font-semibold text-ink">{idx + 1}.</span>
                      {q.question_text}
                    </p>
                    <span className="shrink-0 font-bold text-navy-900">
                      {formatScore(q.avg_score)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface/60 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                ข้อเสนอแนะจากผู้เรียน (ไม่ระบุตัวตน) ({(detailQuery.data.comments || []).length})
              </div>
              {(detailQuery.data.comments || []).length === 0 ? (
                <p className="text-sm text-ink-muted">ยังไม่มีข้อเสนอแนะเพิ่มเติมสำหรับรายวิชานี้</p>
              ) : (
                <ul className="space-y-2">
                  {detailQuery.data.comments.map((c, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg border border-border bg-white p-3 text-sm text-ink-secondary"
                    >
                      &ldquo;{c}&rdquo;
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
