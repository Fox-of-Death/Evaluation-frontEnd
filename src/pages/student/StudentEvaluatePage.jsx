import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Info,
  Lock,
  Send,
} from 'lucide-react';
import {
  decodeEvalId,
  encodeEvalId,
  getStudentEvalForm,
  getStudentEvalHome,
  saveStudentEval,
} from '../../api/studentEval';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { getScoreLevel, SCORE_OPTIONS } from '../../utils/scoreLevel';
import { formatScore, formatThaiDateTime } from '../../utils/format';

const MAX_COMMENT_LENGTH = 2000;

export function StudentEvaluatePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { teacherId, subjectCode } = useMemo(() => decodeEvalId(id), [id]);
  const draftKey = useMemo(
    () => `eval_draft_${user?.student_code || 'stu'}_${teacherId}_${subjectCode}`,
    [user?.student_code, teacherId, subjectCode]
  );

  const [scores, setScores] = useState({});
  const [comment, setComment] = useState('');
  const [missingIds, setMissingIds] = useState([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(null);

  const questionRefs = useRef({});

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['student', 'evaluation', 'form', teacherId, subjectCode],
    queryFn: () => getStudentEvalForm(teacherId, subjectCode),
    enabled: Boolean(teacherId && subjectCode),
  });

  // Also keep home list warm so we can jump straight to "ประเมินวิชาถัดไป"
  const homeQuery = useQuery({
    queryKey: ['student', 'evaluation', 'home'],
    queryFn: getStudentEvalHome,
  });

  const isReadOnly = Boolean(data?.already);

  // Hydrate either saved answers (read-only) or sessionStorage draft
  useEffect(() => {
    setSubmittedSuccess(null);
    setSubmitError('');
    setMissingIds([]);
    if (!data) return;

    if (data.already) {
      setScores(data.answers || {});
      setComment(data.comment || '');
      return;
    }

    try {
      const raw = sessionStorage.getItem(draftKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        setScores(parsed?.scores || {});
        setComment(parsed?.comment || '');
      } else {
        setScores({});
        setComment('');
      }
    } catch {
      setScores({});
      setComment('');
    }
  }, [data, draftKey]);

  // Auto-save draft to sessionStorage when editing
  useEffect(() => {
    if (!data || isReadOnly || submittedSuccess) return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({ scores, comment }));
    } catch {
      // Ignore storage quota errors
    }
  }, [scores, comment, data, isReadOnly, submittedSuccess, draftKey]);

  const aspects = data?.aspects || [];
  const allQuestions = useMemo(
    () => aspects.flatMap((a) => a.questions || []),
    [aspects]
  );
  const totalQuestions = allQuestions.length;
  const answeredCount = useMemo(
    () => allQuestions.filter((q) => scores[q.id] >= 1 && scores[q.id] <= 5).length,
    [allQuestions, scores]
  );

  // Compute aspect averages for confirmation summary
  const aspectSummaries = useMemo(() => {
    return aspects.map((aspect) => {
      const qs = aspect.questions || [];
      const vals = qs.map((q) => Number(scores[q.id])).filter((v) => v >= 1 && v <= 5);
      const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      return {
        id: aspect.id,
        name: aspect.name,
        avg,
        count: qs.length,
      };
    });
  }, [aspects, scores]);

  const overallAvg = useMemo(() => {
    const vals = allQuestions
      .map((q) => Number(scores[q.id]))
      .filter((v) => v >= 1 && v <= 5);
    if (!vals.length) return 0;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }, [allQuestions, scores]);

  const nextPendingSubject = useMemo(() => {
    const list = homeQuery.data?.matched || [];
    return (
      list.find(
        (s) =>
          !s.done &&
          !(Number(s.teacher_id) === Number(teacherId) && s.subject_code === subjectCode)
      ) || null
    );
  }, [homeQuery.data, teacherId, subjectCode]);

  const saveMutation = useMutation({
    mutationFn: saveStudentEval,
    onSuccess: (res) => {
      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        // Ignore
      }
      setShowConfirmModal(false);
      setSubmittedSuccess(res);
      queryClient.invalidateQueries({ queryKey: ['student', 'evaluation'] });
    },
    onError: (err) => {
      setShowConfirmModal(false);
      if (err?.response?.status === 409) {
        // Already submitted on server -> refetch to enter read-only mode
        refetch();
        return;
      }
      setSubmitError(err?.userMessage || 'ไม่สามารถบันทึกแบบประเมินได้ กรุณาลองใหม่อีกครั้ง');
    },
  });

  function handleSelectScore(questionId, value) {
    if (isReadOnly) return;
    setScores((prev) => ({ ...prev, [questionId]: value }));
    setMissingIds((prev) => prev.filter((qid) => qid !== questionId));
  }

  function handleRequestSubmit() {
    setSubmitError('');
    const unanswered = allQuestions
      .filter((q) => !(scores[q.id] >= 1 && scores[q.id] <= 5))
      .map((q) => q.id);

    if (unanswered.length > 0) {
      setMissingIds(unanswered);
      const firstId = unanswered[0];
      const el = questionRefs.current[firstId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setMissingIds([]);
    setShowConfirmModal(true);
  }

  function handleConfirmSubmit() {
    const payloadScores = {};
    for (const q of allQuestions) {
      payloadScores[String(q.id)] = Number(scores[q.id]);
    }
    saveMutation.mutate({
      teacher_id: teacherId,
      subject_code: subjectCode,
      scores: payloadScores,
      comment: comment.trim(),
    });
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <CardSkeleton lines={2} />
        <CardSkeleton lines={5} />
        <CardSkeleton lines={5} />
      </div>
    );
  }

  if (isError || !data?.target) {
    return (
      <div className="space-y-4">
        <Link to="/student/home" className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-700 hover:text-navy-900">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          กลับหน้าหลัก
        </Link>
        <ErrorState
          title="ไม่สามารถเปิดแบบประเมินได้"
          description={error?.userMessage || 'ไม่พบรายวิชาที่ต้องการประเมิน'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const target = data.target;
  const year = data.year || {};
  const termLabel =
    year.label ||
    (year.semester && year.academic_year
      ? `ภาคเรียนที่ ${year.semester} ปีการศึกษา ${year.academic_year}`
      : '-');
  const roomLabel =
    target.room ||
    (user?.level && user?.room ? `${user.level}/${user.room}` : user?.room || '-');

  // 8: Thank-you screen after successful submission
  if (submittedSuccess) {
    const scoreInfo = getScoreLevel(submittedSuccess.avg_score || overallAvg);
    return (
      <div className="mx-auto max-w-xl py-8">
        <Card>
          <CardBody className="flex flex-col items-center p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success-50 text-success-600 border border-success-200">
              <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
            </div>
            <h1 className="mt-5 text-xl font-bold text-navy-900">
              ส่งแบบประเมินเรียบร้อยแล้ว
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              ขอบคุณที่ร่วมประเมินการสอนของ{' '}
              <strong className="text-ink">{target.teacher_name}</strong> ในรายวิชา{' '}
              <strong className="text-ink">
                {target.subject_code} {target.subject_name}
              </strong>
            </p>

            <div className="mt-5 flex items-center gap-3 rounded-xl border border-border bg-surface px-5 py-3">
              <span className="text-sm text-ink-secondary">คะแนนเฉลี่ยที่คุณให้:</span>
              <span className="text-lg font-bold text-navy-900">
                {formatScore(submittedSuccess.avg_score || overallAvg)}
              </span>
              <Badge variant={scoreInfo.variant}>{scoreInfo.level}</Badge>
            </div>

            <div className="mt-7 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
              {nextPendingSubject && (
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() =>
                    navigate(
                      `/student/evaluate/${encodeEvalId(
                        nextPendingSubject.teacher_id,
                        nextPendingSubject.subject_code
                      )}`
                    )
                  }
                >
                  ประเมินวิชาถัดไป
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
              <Link to="/student/home">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  กลับหน้าหลัก
                </Button>
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  let runningQuestionNo = 0;

  return (
    <div className="space-y-5">
      {/* Back link */}
      <div>
        <Link
          to="/student/home"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          กลับหน้ารายการประเมิน
        </Link>
      </div>

      {/* 1: Sticky Top Context & Progress Bar */}
      <div className="sticky top-16 z-20 -mx-4 border-y border-border bg-surface-card/95 px-4 py-3 shadow-xs backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-base font-bold text-navy-900">
                {target.teacher_name || '-'}
              </h1>
              {isReadOnly && (
                <Badge variant="success">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  ส่งแบบประเมินแล้ว (อ่านอย่างเดียว)
                </Badge>
              )}
            </div>
            <p className="mt-0.5 text-xs text-ink-secondary">
              <span className="font-mono font-semibold text-navy-700">
                {target.subject_code || '-'}
              </span>{' '}
              {target.subject_name || '-'} · ห้อง {roomLabel} · {termLabel}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <p className="text-xs font-semibold text-navy-800">
                ตอบแล้ว {answeredCount}/{totalQuestions} ข้อ
              </p>
              <div className="mt-1 h-1.5 w-32 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className={`h-full rounded-full transition-all ${
                    answeredCount === totalQuestions && totalQuestions > 0
                      ? 'bg-success-600'
                      : 'bg-navy-800'
                  }`}
                  style={{
                    width: `${totalQuestions ? Math.round((answeredCount * 100) / totalQuestions) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Read-only info banner */}
      {isReadOnly && (
        <div className="flex items-start gap-2.5 rounded-xl border border-success-200 bg-success-50 p-4 text-sm text-success-700">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">คุณได้ส่งแบบประเมินรายวิชานี้เรียบร้อยแล้ว</p>
            <p className="mt-0.5 text-xs text-ink-secondary">
              วันที่ส่ง: {formatThaiDateTime(data.already?.submitted_at || data.already?.created_at)} ·
              คะแนนเฉลี่ย: <strong>{formatScore(data.already?.avg_score || overallAvg)}</strong> (ระบบแสดงในโหมดอ่านอย่างเดียว)
            </p>
          </div>
        </div>
      )}

      {/* 2: Scoring Instructions & Legend */}
      <Card>
        <CardBody className="space-y-3 p-4 sm:p-5">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" aria-hidden="true" />
            <div className="text-sm text-ink-secondary">
              <p className="font-semibold text-ink">คำชี้แจงการให้คะแนน</p>
              <p className="mt-0.5 text-xs sm:text-sm">
                กรุณาเลือกระดับความพึงพอใจที่ตรงกับความเป็นจริงมากที่สุดในแต่ละข้อ (1–5 คะแนน)
                ระบบจะบันทึกร่างอัตโนมัติระหว่างทำแบบประเมิน
              </p>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {SCORE_OPTIONS.map((opt) => (
              <div
                key={opt.value}
                className="rounded-lg border border-border bg-surface px-2 py-2 text-center"
              >
                <p className="text-sm font-bold text-navy-800">{opt.value}</p>
                <p className="text-[11px] text-ink-secondary leading-tight">{opt.label}</p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Validation or Submit Error Banner */}
      {(missingIds.length > 0 || submitError) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger-200 bg-danger-50 p-4 text-sm text-danger-700"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            {missingIds.length > 0 ? (
              <p className="font-medium">
                ยังตอบไม่ครบอีก {missingIds.length} ข้อ กรุณาให้คะแนนข้อที่ไฮไลต์สีแดงให้ครบทุกข้อก่อนส่ง
              </p>
            ) : (
              <p className="font-medium">{submitError}</p>
            )}
          </div>
        </div>
      )}

      {/* 3: Questions Grouped by Aspect */}
      <div className="space-y-5">
        {aspects.map((aspect) => (
          <Card key={aspect.id}>
            <CardHeader
              title={aspect.name}
              description={aspect.description}
              className="bg-navy-50/40"
            />
            <div className="divide-y divide-border">
              {(aspect.questions || []).map((question) => {
                runningQuestionNo += 1;
                const selected = scores[question.id];
                const isMissing = missingIds.includes(question.id);

                return (
                  <div
                    key={question.id}
                    ref={(el) => {
                      questionRefs.current[question.id] = el;
                    }}
                    className={`p-4 sm:p-5 transition-colors ${
                      isMissing ? 'bg-danger-50/70' : ''
                    }`}
                  >
                    <fieldset>
                      <legend className="text-sm font-medium text-ink leading-relaxed sm:text-[15px]">
                        <span className="mr-2 inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-navy-100 px-1.5 text-xs font-bold text-navy-800">
                          {runningQuestionNo}
                        </span>
                        {question.text}
                      </legend>

                      {isMissing && (
                        <p className="mt-1.5 text-xs font-medium text-danger-700">
                          * กรุณาเลือกคะแนนสำหรับข้อนี้
                        </p>
                      )}

                      <div className="mt-3.5 grid grid-cols-5 gap-2 sm:gap-3">
                        {SCORE_OPTIONS.map((opt) => {
                          const isChecked = Number(selected) === opt.value;
                          return (
                            <label
                              key={opt.value}
                              className={`flex flex-col items-center justify-center rounded-xl border px-1 py-2.5 text-center transition-all select-none ${
                                isReadOnly ? 'cursor-default' : 'cursor-pointer'
                              } ${
                                isChecked
                                  ? 'border-navy-800 bg-navy-800 text-white shadow-xs'
                                  : isMissing
                                    ? 'border-danger-200 bg-white text-ink hover:border-navy-400'
                                    : 'border-border-strong bg-white text-ink hover:border-navy-500 hover:bg-navy-50/40'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`question_${question.id}`}
                                value={opt.value}
                                checked={isChecked}
                                disabled={isReadOnly}
                                onChange={() => handleSelectScore(question.id, opt.value)}
                                className="sr-only"
                              />
                              <span className="text-base font-bold leading-none sm:text-lg">
                                {opt.value}
                              </span>
                              <span
                                className={`mt-1 text-[10px] leading-tight sm:text-xs ${
                                  isChecked ? 'text-navy-100' : 'text-ink-muted'
                                }`}
                              >
                                {opt.label}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>

      {/* 5: Optional Comment Textarea with Counter */}
      <Card>
        <CardHeader
          title="ข้อเสนอแนะเพิ่มเติม (ไม่บังคับ)"
          description="แสดงความคิดเห็นเชิงสร้างสรรค์เพื่อช่วยพัฒนาการจัดการเรียนการสอน"
        />
        <CardBody>
          <label htmlFor="eval-comment" className="sr-only">
            ข้อเสนอแนะเพิ่มเติม
          </label>
          <textarea
            id="eval-comment"
            rows={4}
            maxLength={MAX_COMMENT_LENGTH}
            disabled={isReadOnly}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              isReadOnly
                ? 'ไม่มีข้อเสนอแนะเพิ่มเติม'
                : 'พิมพ์ข้อเสนอแนะหรือจุดเด่นของครูผู้สอน...'
            }
            className="w-full rounded-xl border border-border-strong bg-white p-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-navy-600 focus:outline-none disabled:bg-surface-muted disabled:text-ink-secondary"
          />
          <div className="mt-1.5 flex items-center justify-between text-xs text-ink-muted">
            <span>ข้อมูลข้อเสนอแนะจะไม่แสดงชื่อผู้ประเมิน</span>
            <span>
              {comment.length.toLocaleString('th-TH')} / {MAX_COMMENT_LENGTH.toLocaleString('th-TH')} ตัวอักษร
            </span>
          </div>
        </CardBody>
      </Card>

      {/* Bottom Submit Action */}
      {!isReadOnly && (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
          <Link to="/student/home">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              บันทึกไว้ทำต่อภายหลัง
            </Button>
          </Link>
          <Button
            variant="primary"
            size="lg"
            onClick={handleRequestSubmit}
            className="w-full sm:w-auto"
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            ตรวจสอบและส่งแบบประเมิน
          </Button>
        </div>
      )}

      {/* 6: Summary Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => !saveMutation.isPending && setShowConfirmModal(false)}
        title="สรุปและยืนยันการส่งแบบประเมิน"
        description={`${target.teacher_name} · ${target.subject_code} ${target.subject_name}`}
        maxWidth="max-w-xl"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowConfirmModal(false)}
              disabled={saveMutation.isPending}
            >
              กลับไปแก้ไข
            </Button>
            <Button
              variant="primary"
              onClick={handleConfirmSubmit}
              disabled={saveMutation.isPending}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {saveMutation.isPending ? 'กำลังส่งข้อมูล...' : 'ยืนยันส่งแบบประเมิน'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="divide-y divide-border rounded-xl border border-border bg-surface/60">
            {aspectSummaries.map((item) => {
              const lvl = getScoreLevel(item.avg);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{item.name}</p>
                    <p className="text-xs text-ink-muted">{item.count} ข้อคำถาม</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-bold text-navy-900">
                      {formatScore(item.avg)}
                    </span>
                    <Badge variant={lvl.variant}>{lvl.level}</Badge>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between rounded-xl bg-navy-50 px-4 py-3">
            <span className="text-sm font-semibold text-navy-900">คะแนนเฉลี่ยรวมทั้งหมด</span>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-navy-900">
                {formatScore(overallAvg)}
              </span>
              <Badge variant={getScoreLevel(overallAvg).variant}>
                {getScoreLevel(overallAvg).level}
              </Badge>
            </div>
          </div>

          {comment.trim() && (
            <div className="rounded-xl border border-border bg-white p-3.5">
              <p className="text-xs font-semibold text-ink-muted">ข้อเสนอแนะเพิ่มเติม</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{comment.trim()}</p>
            </div>
          )}

          <div className="flex items-start gap-2 rounded-xl border border-warning-200 bg-warning-50 p-3 text-xs text-warning-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>หมายเหตุ:</strong> เมื่อยืนยันการส่งแบบประเมินแล้ว จะไม่สามารถกลับมาแก้ไขคะแนนหรือข้อเสนอแนะได้อีก
            </span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
