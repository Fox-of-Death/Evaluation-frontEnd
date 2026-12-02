import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  History,
  MessageSquareText,
} from 'lucide-react';
import { getStudentEvalForm, getStudentEvalHistory } from '../../api/studentEval';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { CardSkeleton, TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { getScoreLevel } from '../../utils/scoreLevel';
import { formatScore, formatThaiDateTime } from '../../utils/format';

const PAGE_SIZE = 5;

export function StudentHistoryPage() {
  const [termFilter, setTermFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedItem, setSelectedItem] = useState(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['student', 'evaluation', 'history'],
    queryFn: getStudentEvalHistory,
  });

  // When viewing detail in real-backend mode (item has no inline answers), fetch via form endpoint
  const detailQuery = useQuery({
    queryKey: [
      'student',
      'evaluation',
      'history-detail',
      selectedItem?.teacher_id,
      selectedItem?.subject_code,
    ],
    queryFn: () =>
      getStudentEvalForm(selectedItem.teacher_id, selectedItem.subject_code),
    enabled: Boolean(selectedItem && !selectedItem.answers),
  });

  const items = data?.items || [];

  const termOptions = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      const key = `${item.academic_year || '-'}-${item.semester || '-'}`;
      if (!map.has(key)) {
        map.set(key, item.term_label || `ภาคเรียนที่ ${item.semester} ปีการศึกษา ${item.academic_year}`);
      }
    }
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [items]);

  const filteredItems = useMemo(() => {
    if (termFilter === 'all') return items;
    return items.filter(
      (item) => `${item.academic_year || '-'}-${item.semester || '-'}` === termFilter
    );
  }, [items, termFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, safePage]);

  const modalAspects = selectedItem?.answers
    ? data?.aspects || []
    : detailQuery.data?.aspects || [];
  const modalAnswers = selectedItem?.answers || detailQuery.data?.answers || {};
  const modalComment =
    selectedItem?.comment !== undefined
      ? selectedItem.comment
      : detailQuery.data?.comment || '';

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="hidden md:block">
          <TableSkeleton rows={5} cols={6} />
        </div>
        <div className="space-y-3 md:hidden">
          <CardSkeleton lines={3} />
          <CardSkeleton lines={3} />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="ไม่สามารถโหลดประวัติการประเมินได้"
        description={error?.userMessage || 'กรุณาลองใหม่อีกครั้ง'}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Term Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">
            ประวัติการประเมินของตนเอง
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            รายการแบบประเมินการสอนที่คุณได้ส่งเรียบร้อยแล้วทั้งหมด ({filteredItems.length} รายการ)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
          <label htmlFor="history-term-filter" className="sr-only">
            กรองตามปีการศึกษาและภาคเรียน
          </label>
          <select
            id="history-term-filter"
            value={termFilter}
            onChange={(e) => {
              setTermFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-border-strong bg-surface-card px-3 text-sm text-ink focus:border-navy-600 focus:outline-none"
          >
            <option value="all">ทุกปีการศึกษา / ภาคเรียน</option>
            {termOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={History}
          title="ยังไม่มีประวัติการประเมิน"
          description="เมื่อคุณส่งแบบประเมินรายวิชาแล้ว รายการจะแสดงที่นี่"
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-muted/70 text-xs font-semibold text-ink-secondary">
                  <tr>
                    <th className="px-4 py-3.5">วันที่ส่ง</th>
                    <th className="px-4 py-3.5">ครูผู้สอน</th>
                    <th className="px-4 py-3.5">รหัส - ชื่อรายวิชา</th>
                    <th className="px-4 py-3.5">ปีการศึกษา / ภาคเรียน</th>
                    <th className="px-4 py-3.5 text-center">คะแนนเฉลี่ย</th>
                    <th className="px-4 py-3.5 text-right">รายละเอียด</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedItems.map((item) => {
                    const levelInfo = getScoreLevel(item.avg_score);
                    return (
                      <tr key={item.id} className="hover:bg-surface/60 transition-colors">
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-ink-secondary">
                          {formatThaiDateTime(item.submitted_at)}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-ink">{item.teacher_name || '-'}</p>
                          <p className="text-xs text-ink-muted">{item.dept_name || '-'}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-mono text-xs font-semibold text-navy-700">
                            {item.subject_code || '-'}
                          </p>
                          <p className="text-sm text-ink">{item.subject_name || '-'}</p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-ink-secondary">
                          {item.term_label || '-'}
                        </td>
                        <td className="px-4 py-3.5 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <span className="font-bold text-navy-900">
                              {formatScore(item.avg_score)}
                            </span>
                            <Badge variant={levelInfo.variant}>{levelInfo.level}</Badge>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSelectedItem(item)}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            ดูรายละเอียด
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {paginatedItems.map((item) => {
              const levelInfo = getScoreLevel(item.avg_score);
              return (
                <Card key={item.id}>
                  <CardBody className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-navy-900">{item.teacher_name || '-'}</p>
                        <p className="text-xs text-ink-muted">{item.dept_name || '-'}</p>
                      </div>
                      <Badge variant={levelInfo.variant}>
                        {formatScore(item.avg_score)} ({levelInfo.level})
                      </Badge>
                    </div>

                    <div className="rounded-lg border border-border bg-surface/70 p-2.5">
                      <p className="font-mono text-xs font-semibold text-navy-700">
                        {item.subject_code || '-'}
                      </p>
                      <p className="text-sm text-ink">{item.subject_name || '-'}</p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>{item.term_label || '-'}</span>
                      <span>{formatThaiDateTime(item.submitted_at)}</span>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      onClick={() => setSelectedItem(item)}
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      ดูรายละเอียดคะแนนรายข้อ
                    </Button>
                  </CardBody>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-ink-secondary">
                หน้า {safePage} จาก {totalPages} (แสดง {paginatedItems.length} จาก {filteredItems.length} รายการ)
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  ก่อนหน้า
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  ถัดไป
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title="รายละเอียดแบบประเมินที่ส่งแล้ว"
        description={
          selectedItem
            ? `${selectedItem.teacher_name} · ${selectedItem.subject_code} ${selectedItem.subject_name}`
            : ''
        }
        maxWidth="max-w-2xl"
        footer={
          <Button variant="secondary" onClick={() => setSelectedItem(null)}>
            ปิดหน้าต่าง
          </Button>
        }
      >
        {selectedItem && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-navy-50 px-4 py-3 text-sm">
              <div>
                <p className="text-xs text-ink-muted">{selectedItem.term_label || '-'}</p>
                <p className="text-xs text-ink-secondary">
                  ส่งเมื่อ {formatThaiDateTime(selectedItem.submitted_at)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-ink-secondary">คะแนนเฉลี่ย:</span>
                <span className="text-lg font-bold text-navy-900">
                  {formatScore(selectedItem.avg_score)}
                </span>
                <Badge variant={getScoreLevel(selectedItem.avg_score).variant}>
                  {getScoreLevel(selectedItem.avg_score).level}
                </Badge>
              </div>
            </div>

            {detailQuery.isLoading ? (
              <CardSkeleton lines={5} />
            ) : (
              <>
                <div className="space-y-3">
                  {modalAspects.map((aspect) => (
                    <div key={aspect.id} className="rounded-xl border border-border overflow-hidden">
                      <div className="bg-surface-muted/70 px-4 py-2.5 text-xs font-semibold text-navy-900">
                        {aspect.name}
                      </div>
                      <div className="divide-y divide-border">
                        {(aspect.questions || []).map((q, idx) => {
                          const sc = modalAnswers[q.id];
                          return (
                            <div
                              key={q.id}
                              className="flex items-start justify-between gap-3 px-4 py-2.5 text-sm"
                            >
                              <p className="text-ink-secondary">
                                <span className="mr-1.5 font-semibold text-ink">{idx + 1}.</span>
                                {q.text}
                              </p>
                              <Badge variant="navy" className="shrink-0">
                                {sc ? `${sc} / 5` : '-'}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-border bg-surface/60 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                    <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                    ข้อเสนอแนะเพิ่มเติมที่เคยส่ง
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm text-ink-secondary">
                    {modalComment ? modalComment : 'ไม่มีข้อเสนอแนะเพิ่มเติม'}
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
