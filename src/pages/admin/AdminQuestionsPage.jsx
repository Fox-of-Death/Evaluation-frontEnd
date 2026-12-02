import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  CheckCircle2,
  ListChecks,
  Pencil,
  Plus,
  Power,
  Search,
  Trash2,
} from 'lucide-react';
import {
  createAdminQuestion,
  deleteAdminQuestion,
  getAdminQuestions,
  updateAdminQuestion,
} from '../../api/adminEval';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';

const questionSchema = z.object({
  aspect_id: z.coerce.number().int().positive('กรุณาเลือกหมวดหมู่'),
  text: z.string().trim().min(1, 'กรุณากรอกข้อความคำถาม').max(500),
  description: z.string().trim().max(500).optional().default(''),
});

export function AdminQuestionsPage() {
  const queryClient = useQueryClient();
  const [selectedAspectId, setSelectedAspectId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [deletingQuestion, setDeletingQuestion] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'questions'],
    queryFn: getAdminQuestions,
  });

  const aspects = data?.aspects || [];

  const form = useForm({
    resolver: zodResolver(questionSchema),
    defaultValues: { aspect_id: '', text: '', description: '' },
  });

  const createMut = useMutation({
    mutationFn: createAdminQuestion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      setShowFormModal(false);
      setFeedback({ type: 'success', text: 'เพิ่มข้อคำถามใหม่เรียบร้อยแล้ว' });
    },
    onError: (err) => setFeedback({ type: 'error', text: err?.userMessage || 'ไม่สามารถเพิ่มข้อคำถามได้' }),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, payload }) => updateAdminQuestion(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      setShowFormModal(false);
      setEditingQuestion(null);
      setFeedback({ type: 'success', text: 'บันทึกการแก้ไขข้อคำถามเรียบร้อยแล้ว' });
    },
    onError: (err) => setFeedback({ type: 'error', text: err?.userMessage || 'ไม่สามารถอัปเดตข้อคำถามได้' }),
  });

  const deleteMut = useMutation({
    mutationFn: deleteAdminQuestion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      setDeletingQuestion(null);
      setFeedback({ type: 'success', text: 'ลบข้อคำถามเรียบร้อยแล้ว' });
    },
    onError: (err) => {
      setDeletingQuestion(null);
      setFeedback({ type: 'error', text: err?.userMessage || 'ไม่สามารถลบข้อคำถามได้' });
    },
  });

  const filteredAspects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return aspects
      .filter((a) => selectedAspectId === 'all' || String(a.id) === String(selectedAspectId))
      .map((a) => ({
        ...a,
        questions: (a.questions || []).filter(
          (item) =>
            !q ||
            String(item.text || '').toLowerCase().includes(q) ||
            String(item.description || '').toLowerCase().includes(q)
        ),
      }));
  }, [aspects, selectedAspectId, searchQuery]);

  function openCreate(defaultAspectId) {
    setFeedback({ type: '', text: '' });
    setEditingQuestion(null);
    form.reset({
      aspect_id: defaultAspectId || aspects[0]?.id || '',
      text: '',
      description: '',
    });
    setShowFormModal(true);
  }

  function openEdit(question, aspectId) {
    setFeedback({ type: '', text: '' });
    setEditingQuestion(question);
    form.reset({
      aspect_id: aspectId,
      text: question.text || '',
      description: question.description || '',
    });
    setShowFormModal(true);
  }

  function onSubmit(values) {
    if (editingQuestion) {
      updateMut.mutate({
        id: editingQuestion.id,
        payload: { text: values.text, description: values.description },
      });
    } else {
      createMut.mutate(values);
    }
  }

  if (isLoading) return <TableSkeleton rows={6} cols={4} />;
  if (isError) {
    return (
      <ErrorState
        title="ไม่สามารถโหลดข้อคำถามได้"
        description={error?.userMessage}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">
            จัดการข้อคำถามการประเมิน
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            บริหารจัดการข้อคำถามในแต่ละด้าน เปิด-ปิดการใช้งาน หรือเพิ่มข้อคำถามใหม่
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => openCreate()}
          disabled={aspects.length === 0}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          เพิ่มข้อคำถามใหม่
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

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <label htmlFor="filter-aspect" className="text-sm font-medium text-ink-secondary shrink-0">
            หมวดหมู่:
          </label>
          <select
            id="filter-aspect"
            value={selectedAspectId}
            onChange={(e) => setSelectedAspectId(e.target.value)}
            className="h-10 rounded-xl border border-border-strong bg-surface-card px-3 text-sm text-ink focus:border-navy-600 focus:outline-none"
          >
            <option value="all">ทุกหมวดหมู่ ({aspects.length} ด้าน)</option>
            {aspects.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาข้อความคำถาม..."
            aria-label="ค้นหาข้อคำถาม"
            className="h-10 w-full rounded-xl border border-border-strong bg-surface-card pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-navy-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Grouped Question Cards */}
      {filteredAspects.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="ไม่พบข้อคำถาม"
          description="กรุณาเพิ่มหมวดหมู่การประเมินก่อนสร้างข้อคำถาม"
        />
      ) : (
        <div className="space-y-5">
          {filteredAspects.map((aspect) => (
            <Card key={aspect.id} className="overflow-hidden">
              <CardHeader
                title={aspect.name}
                description={`จำนวน ${aspect.questions.length} ข้อคำถาม`}
                className="bg-navy-50/40"
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openCreate(aspect.id)}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    เพิ่มข้อในด้านนี้
                  </Button>
                }
              />
              {aspect.questions.length === 0 ? (
                <div className="p-6 text-center text-sm text-ink-muted">
                  ยังไม่มีข้อคำถามในหมวดหมู่นี้
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {aspect.questions.map((q, idx) => {
                    const active = Number(q.is_active) === 1;
                    const hasAnswers = Number(q.answer_count || 0) > 0;
                    return (
                      <div
                        key={q.id}
                        className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md bg-navy-100 px-1.5 text-xs font-bold text-navy-800">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-ink">{q.text}</p>
                              {q.description && (
                                <p className="mt-0.5 text-xs text-ink-secondary">
                                  {q.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Badge variant={active ? 'success' : 'neutral'}>
                            {active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                          </Badge>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openEdit(q, aspect.id)}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            แก้ไข
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              updateMut.mutate({
                                id: q.id,
                                payload: { is_active: !active },
                              })
                            }
                          >
                            <Power className="h-3.5 w-3.5" aria-hidden="true" />
                            {active ? 'ปิด' : 'เปิด'}
                          </Button>
                          <Button
                            variant="dangerOutline"
                            size="sm"
                            disabled={hasAnswers}
                            title={
                              hasAnswers
                                ? 'มีคำตอบของผู้เรียนแล้ว ลบไม่ได้ (ให้ปิดใช้งานแทน)'
                                : 'ลบข้อคำถาม'
                            }
                            onClick={() => setDeletingQuestion(q)}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Question Modal */}
      <Modal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={editingQuestion ? 'แก้ไขข้อคำถาม' : 'เพิ่มข้อคำถามใหม่'}
        maxWidth="max-w-xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowFormModal(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="primary"
              onClick={form.handleSubmit(onSubmit)}
              disabled={createMut.isPending || updateMut.isPending}
            >
              {createMut.isPending || updateMut.isPending ? 'กำลังบันทึก...' : 'บันทึกข้อคำถาม'}
            </Button>
          </>
        }
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {!editingQuestion && (
            <div>
              <label htmlFor="q-aspect" className="block text-sm font-medium text-ink">
                หมวดหมู่ / ด้านการประเมิน
              </label>
              <select
                id="q-aspect"
                className="mt-1.5 w-full rounded-lg border border-border-strong bg-white px-3 py-2.5 text-sm text-ink focus:border-navy-600 focus:outline-none"
                {...form.register('aspect_id')}
              >
                {aspects.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="q-text" className="block text-sm font-medium text-ink">
              ข้อความคำถาม
            </label>
            <textarea
              id="q-text"
              rows={3}
              placeholder="กรอกข้อความคำถามที่ชัดเจนสำหรับผู้เรียน..."
              className="mt-1.5 w-full rounded-lg border border-border-strong bg-white p-3 text-sm text-ink focus:border-navy-600 focus:outline-none"
              {...form.register('text')}
            />
            {form.formState.errors.text && (
              <p className="mt-1 text-xs text-danger-700">
                {form.formState.errors.text.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="q-desc" className="block text-sm font-medium text-ink">
              คำอธิบายเพิ่มเติม (ไม่บังคับ)
            </label>
            <input
              id="q-desc"
              type="text"
              placeholder="คำอธิบายสั้นๆ ขยายความข้อคำถาม"
              className="mt-1.5 w-full rounded-lg border border-border-strong bg-white px-3.5 py-2.5 text-sm text-ink focus:border-navy-600 focus:outline-none"
              {...form.register('description')}
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingQuestion)}
        onClose={() => setDeletingQuestion(null)}
        title="ยืนยันการลบข้อคำถาม"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingQuestion(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="danger"
              onClick={() => deleteMut.mutate(deletingQuestion.id)}
              disabled={deleteMut.isPending}
            >
              {deleteMut.isPending ? 'กำลังลบ...' : 'ยืนยันลบ'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-secondary">
          ต้องการลบข้อคำถาม <strong className="text-ink">&ldquo;{deletingQuestion?.text}&rdquo;</strong> ใช่หรือไม่?
        </p>
      </Modal>
    </div>
  );
}
