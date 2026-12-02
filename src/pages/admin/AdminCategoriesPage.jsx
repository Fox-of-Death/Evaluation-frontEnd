import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  CheckCircle2,
  FolderTree,
  Pencil,
  Plus,
  Power,
  Trash2,
} from 'lucide-react';
import {
  createAdminAspect,
  deleteAdminAspect,
  getAdminQuestions,
  updateAdminAspect,
} from '../../api/adminEval';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatNumber } from '../../utils/format';

const aspectSchema = z.object({
  name: z.string().trim().min(1, 'กรุณากรอกชื่อหมวดหมู่ / ด้านการประเมิน').max(255),
});

export function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [editingAspect, setEditingAspect] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [deletingAspect, setDeletingAspect] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'questions'],
    queryFn: getAdminQuestions,
  });

  const form = useForm({
    resolver: zodResolver(aspectSchema),
    defaultValues: { name: '' },
  });

  const aspects = data?.aspects || [];

  const createMut = useMutation({
    mutationFn: createAdminAspect,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      setShowFormModal(false);
      setFeedback({ type: 'success', text: 'เพิ่มหมวดหมู่การประเมินเรียบร้อยแล้ว' });
    },
    onError: (err) => setFeedback({ type: 'error', text: err?.userMessage || 'ไม่สามารถเพิ่มหมวดหมู่ได้' }),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, payload }) => updateAdminAspect(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      setShowFormModal(false);
      setEditingAspect(null);
      setFeedback({ type: 'success', text: 'บันทึกการแก้ไขหมวดหมู่เรียบร้อยแล้ว' });
    },
    onError: (err) => setFeedback({ type: 'error', text: err?.userMessage || 'ไม่สามารถอัปเดตหมวดหมู่ได้' }),
  });

  const deleteMut = useMutation({
    mutationFn: deleteAdminAspect,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      setDeletingAspect(null);
      setFeedback({ type: 'success', text: 'ลบหมวดหมู่เรียบร้อยแล้ว' });
    },
    onError: (err) => {
      setDeletingAspect(null);
      setFeedback({ type: 'error', text: err?.userMessage || 'ไม่สามารถลบหมวดหมู่ได้' });
    },
  });

  function openCreate() {
    setFeedback({ type: '', text: '' });
    setEditingAspect(null);
    form.reset({ name: '' });
    setShowFormModal(true);
  }

  function openEdit(aspect) {
    setFeedback({ type: '', text: '' });
    setEditingAspect(aspect);
    form.reset({ name: aspect.name || '' });
    setShowFormModal(true);
  }

  function onSubmit(values) {
    if (editingAspect) {
      updateMut.mutate({ id: editingAspect.id, payload: { name: values.name } });
    } else {
      createMut.mutate({ name: values.name });
    }
  }

  if (isLoading) return <TableSkeleton rows={4} cols={5} />;
  if (isError) {
    return (
      <ErrorState
        title="ไม่สามารถโหลดรายการหมวดหมู่ได้"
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
            จัดการหมวดหมู่การประเมิน (ด้าน)
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            เพิ่ม แก้ไข เปิด-ปิดใช้งาน หรือลบหมวดหมู่ของแบบประเมินการสอน
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          เพิ่มหมวดหมู่ใหม่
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

      {aspects.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="ยังไม่มีหมวดหมู่การประเมิน"
          description="เริ่มต้นด้วยการเพิ่มหมวดหมู่ (ด้าน) เพื่อจัดกลุ่มข้อคำถามแบบประเมิน"
          action={
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              เพิ่มหมวดหมู่แรก
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/70 text-xs font-semibold text-ink-secondary">
                <tr>
                  <th className="px-4 py-3.5 w-16 text-center">ลำดับ</th>
                  <th className="px-4 py-3.5">ชื่อหมวดหมู่ / ด้านการประเมิน</th>
                  <th className="px-4 py-3.5 text-center">จำนวนข้อคำถาม</th>
                  <th className="px-4 py-3.5 text-center">สถานะ</th>
                  <th className="px-4 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {aspects.map((aspect, idx) => {
                  const active = Number(aspect.is_active) === 1;
                  const hasAnswers = Number(aspect.answer_count || 0) > 0;
                  return (
                    <tr key={aspect.id} className="hover:bg-surface/60">
                      <td className="px-4 py-3.5 text-center font-semibold text-ink-muted">
                        {aspect.sort_order || idx + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-ink">{aspect.name}</p>
                        {hasAnswers && (
                          <p className="text-xs text-ink-muted">
                            มีคำตอบในระบบแล้ว {formatNumber(aspect.answer_count)} รายการ
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Badge variant="navy">{(aspect.questions || []).length} ข้อ</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Badge variant={active ? 'success' : 'neutral'}>
                          {active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openEdit(aspect)}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            แก้ไข
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              updateMut.mutate({
                                id: aspect.id,
                                payload: { is_active: !active },
                              })
                            }
                            aria-label={active ? 'ปิดใช้งานหมวดหมู่' : 'เปิดใช้งานหมวดหมู่'}
                          >
                            <Power className="h-3.5 w-3.5" aria-hidden="true" />
                            {active ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}
                          </Button>
                          <Button
                            variant="dangerOutline"
                            size="sm"
                            disabled={hasAnswers}
                            title={
                              hasAnswers
                                ? 'ไม่สามารถลบได้เนื่องจากมีคำตอบของผู้เรียนแล้ว (ให้ปิดใช้งานแทน)'
                                : 'ลบหมวดหมู่'
                            }
                            onClick={() => setDeletingAspect(aspect)}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ลบ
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

      {/* Create / Edit Modal */}
      <Modal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={editingAspect ? 'แก้ไขหมวดหมู่การประเมิน' : 'เพิ่มหมวดหมู่การประเมินใหม่'}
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
              {createMut.isPending || updateMut.isPending ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
            </Button>
          </>
        }
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="aspect-name" className="block text-sm font-medium text-ink">
              ชื่อหมวดหมู่ / ด้านการประเมิน
            </label>
            <input
              id="aspect-name"
              type="text"
              placeholder="เช่น ด้านที่ 5 การให้คำปรึกษาและพัฒนาผู้เรียน"
              className="mt-1.5 w-full rounded-lg border border-border-strong bg-white px-3.5 py-2.5 text-sm text-ink focus:border-navy-600 focus:outline-none"
              {...form.register('name')}
            />
            {form.formState.errors.name && (
              <p className="mt-1 text-xs text-danger-700">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingAspect)}
        onClose={() => setDeletingAspect(null)}
        title="ยืนยันการลบหมวดหมู่"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingAspect(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="danger"
              onClick={() => deleteMut.mutate(deletingAspect.id)}
              disabled={deleteMut.isPending}
            >
              {deleteMut.isPending ? 'กำลังลบ...' : 'ยืนยันลบ'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-secondary">
          คุณต้องการลบหมวดหมู่{' '}
          <strong className="text-ink">{deletingAspect?.name}</strong> ใช่หรือไม่?
          การดำเนินการนี้ไม่สามารถย้อนกลับได้
        </p>
      </Modal>
    </div>
  );
}
