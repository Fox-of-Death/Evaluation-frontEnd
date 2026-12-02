import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  getAdminResultDetail,
  getAdminResults,
  resetAdminResults,
} from '../../api/adminEval';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { CardSkeleton, TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { getScoreLevel } from '../../utils/scoreLevel';
import { formatNumber, formatScore, formatThaiDateTime } from '../../utils/format';

const CONFIRM_PHRASE = 'ยืนยันล้างคำตอบ';

export function AdminResultsPage() {
  const queryClient = useQueryClient();
  const [yearId, setYearId] = useState('');
  const [deptId, setDeptId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);

  // Reset modal state: { scope: 'subject' | 'all', teacher_id?, subject_code?, label }
  const [resetTarget, setResetTarget] = useState(null);
  const [confirmInput, setConfirmInput] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const resultsQuery = useQuery({
    queryKey: ['admin', 'results', yearId, deptId, searchQuery],
    queryFn: () =>
      getAdminResults({
        ...(yearId ? { year_id: yearId } : {}),
        ...(deptId ? { dept_id: deptId } : {}),
        ...(searchQuery.trim() ? { q: searchQuery.trim() } : {}),
      }),
  });

  const detailQuery = useQuery({
    queryKey: [
      'admin',
      'results',
      'detail',
      selectedRow?.teacher_id,
      selectedRow?.subject_code,
      resultsQuery.data?.selected_year_id,
    ],
    queryFn: () =>
      getAdminResultDetail(
        selectedRow.teacher_id,
        selectedRow.subject_code,
        resultsQuery.data?.selected_year_id
      ),
    enabled: Boolean(selectedRow),
  });

  const resetMut = useMutation({
    mutationFn: resetAdminResults,
    onSuccess: (res) => {
      setResetTarget(null);
      setConfirmInput('');
      setFeedback({
        type: 'success',
        text: `ล้างข้อมูลคำตอบเรียบร้อยแล้ว (ลบทั้งหมด ${formatNumber(res?.deleted ?? 0)} รายการ)`,
      });
      queryClient.invalidateQueries({ queryKey: ['admin', 'results'] });
      queryClient.invalidateQueries({ queryKey: ['reports', 'evaluation'] });
    },
    onError: (err) => {
      setResetTarget(null);
      setConfirmInput('');
      setFeedback({
        type: 'error',
        text: err?.userMessage || 'ไม่สามารถล้างคำตอบได้ กรุณาลองใหม่อีกครั้ง',
      });
    },
  });

  const data = resultsQuery.data || {};
  const years = data.years || [];
  const departments = data.departments || [];
  const rows = data.rows || [];
  const selectedYearId = data.selected_year_id || 0;

  function openResetModal(target) {
    setFeedback({ type: '', text: '' });
    setConfirmInput('');
    setResetTarget(target);
  }

  function handleConfirmReset() {
    if (!resetTarget || confirmInput.trim() !== CONFIRM_PHRASE) return;
    resetMut.mutate({
      scope: resetTarget.scope,
      year_id: selectedYearId,
      ...(resetTarget.teacher_id ? { teacher_id: resetTarget.teacher_id } : {}),
      ...(resetTarget.subject_code ? { subject_code: resetTarget.subject_code } : {}),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">
            ผลการประเมินรายวิชาและการล้างคำตอบ
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            ตรวจสอบรายละเอียดคำตอบรายวิชาสำหรับผู้ดูแลระบบ และจัดการล้างคำตอบเมื่อจำเป็น
          </p>
        </div>

        <Button
          variant="dangerOutline"
          disabled={!selectedYearId || rows.length === 0}
          onClick={() =>
            openResetModal({
              scope: 'all',
              label: 'คำตอบการประเมินทั้งหมดในภาคเรียนที่เลือก',
            })
          }
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          ล้างคำตอบทั้งภาคเรียน
        </Button>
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

      {/* Filters */}
      <Card>
        <CardBody className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="res-year" className="block text-xs font-semibold text-ink-secondary">
              ปีการศึกษา / ภาคเรียน
            </label>
            <select
              id="res-year"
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
            <label htmlFor="res-dept" className="block text-xs font-semibold text-ink-secondary">
              แผนกวิชา
            </label>
            <select
              id="res-dept"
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
            <label htmlFor="res-search" className="block text-xs font-semibold text-ink-secondary">
              ค้นหาครู / รหัสหรือชื่อรายวิชา
            </label>
            <div className="relative mt-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="res-search"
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

      {resultsQuery.isLoading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : resultsQuery.isError ? (
        <ErrorState
          title="ไม่สามารถโหลดผลการประเมินรายวิชาได้"
          description={resultsQuery.error?.userMessage}
          onRetry={() => resultsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={FileSpreadsheet}
          title="ไม่พบข้อมูลผลการประเมิน"
          description="ยังไม่มีคำตอบการประเมินในเงื่อนไขที่เลือก"
        />
      ) : (
        <Card className="overflow-hidden">
          <CardHeader
            title={`รายการผลการประเมินรายครู-รายวิชา (${rows.length} รายการ)`}
            description="ผู้ดูแลระบบสามารถดูรายละเอียดคำตอบและล้างคำตอบเฉพาะรายวิชาได้"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/70 text-xs font-semibold text-ink-secondary">
                <tr>
                  <th className="px-4 py-3.5">ครูผู้สอน / แผนกวิชา</th>
                  <th className="px-4 py-3.5">รหัส - ชื่อรายวิชา</th>
                  <th className="px-4 py-3.5 text-center">ผู้ตอบ</th>
                  <th className="px-4 py-3.5 text-center">คะแนนเฉลี่ย</th>
                  <th className="px-4 py-3.5 text-center">ส่งล่าสุด</th>
                  <th className="px-4 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => {
                  const lvl = getScoreLevel(row.avg_score);
                  return (
                    <tr
                      key={`${row.teacher_id}-${row.subject_code}`}
                      className="hover:bg-surface/60"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-ink">{row.teacher_name}</p>
                        <p className="text-xs text-ink-muted">{row.dept_name || '-'}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-xs font-semibold text-navy-700">
                          {row.subject_code}
                        </p>
                        <p className="text-sm text-ink">{row.subject_name}</p>
                      </td>
                      <td className="px-4 py-3.5 text-center text-ink-secondary">
                        {formatNumber(row.n_students)} คน
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="font-bold text-navy-900">
                            {formatScore(row.avg_score)}
                          </span>
                          <Badge variant={lvl.variant}>{lvl.level}</Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center text-xs text-ink-muted whitespace-nowrap">
                        {formatThaiDateTime(row.last_at)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSelectedRow(row)}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            รายละเอียด
                          </Button>
                          <Button
                            variant="dangerOutline"
                            size="sm"
                            onClick={() =>
                              openResetModal({
                                scope: 'subject',
                                teacher_id: row.teacher_id,
                                subject_code: row.subject_code,
                                label: `${row.teacher_name} — ${row.subject_code} ${row.subject_name}`,
                              })
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ล้างคำตอบ
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Detail Modal (Admin-only view) */}
      <Modal
        isOpen={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title={selectedRow ? `${selectedRow.teacher_name} — ${selectedRow.subject_code}` : ''}
        description={selectedRow?.subject_name || ''}
        maxWidth="max-w-3xl"
        footer={
          <Button variant="secondary" onClick={() => setSelectedRow(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {detailQuery.isLoading ? (
          <CardSkeleton lines={5} />
        ) : detailQuery.isError ? (
          <ErrorState
            title="ไม่สามารถโหลดรายละเอียดได้"
            description={detailQuery.error?.userMessage}
            onRetry={() => detailQuery.refetch()}
          />
        ) : detailQuery.data ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-navy-50 px-4 py-3 text-sm">
              <span>
                จำนวนผู้ส่งแบบประเมิน:{' '}
                <strong className="text-navy-900">
                  {formatNumber(detailQuery.data.n_students)} คน
                </strong>
              </span>
              <span className="font-bold text-navy-900">
                เฉลี่ยรวม {formatScore(detailQuery.data.avg_score)}
              </span>
            </div>

            <div className="rounded-xl border border-border overflow-hidden">
              <div className="bg-surface-muted/70 px-4 py-2 text-xs font-semibold text-navy-900">
                รายการส่งแบบประเมินล่าสุด ({(detailQuery.data.responses || []).length})
              </div>
              <div className="divide-y divide-border max-h-64 overflow-y-auto">
                {(detailQuery.data.responses || []).map((resp) => (
                  <div key={resp.id} className="px-4 py-3 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-ink">
                        {resp.student_code} · {resp.student_name} ({resp.student_class_text || '-'})
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge variant="navy">{formatScore(resp.avg_score)}</Badge>
                        <span className="text-ink-muted">
                          {formatThaiDateTime(resp.submitted_at)}
                        </span>
                      </div>
                    </div>
                    {resp.comment && (
                      <p className="text-ink-secondary">&ldquo;{resp.comment}&rdquo;</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Typed Confirmation Modal for Reset */}
      <Modal
        isOpen={Boolean(resetTarget)}
        onClose={() => !resetMut.isPending && setResetTarget(null)}
        title="ยืนยันการล้างคำตอบการประเมิน"
        maxWidth="max-w-md"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setResetTarget(null)}
              disabled={resetMut.isPending}
            >
              ยกเลิก
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmReset}
              disabled={confirmInput.trim() !== CONFIRM_PHRASE || resetMut.isPending}
            >
              {resetMut.isPending ? 'กำลังล้างข้อมูล...' : 'ยืนยันล้างคำตอบ'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-danger-200 bg-danger-50 p-3.5 text-xs text-danger-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">คำเตือน: การล้างคำตอบไม่สามารถกู้คืนได้</p>
              <p className="mt-0.5">
                ขอบเขตที่จะลบ: <strong>{resetTarget?.label}</strong>
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="reset-confirm-input" className="block text-sm font-medium text-ink">
              พิมพ์คำว่า <code className="rounded bg-surface-muted px-1.5 py-0.5 font-bold text-danger-700">{CONFIRM_PHRASE}</code> เพื่อยืนยัน
            </label>
            <input
              id="reset-confirm-input"
              type="text"
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              placeholder={CONFIRM_PHRASE}
              className="mt-1.5 w-full rounded-xl border border-border-strong bg-white px-3.5 py-2.5 text-sm text-ink focus:border-danger-600 focus:outline-none"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
