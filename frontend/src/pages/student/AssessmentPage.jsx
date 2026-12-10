import React, { useEffect, useState, useRef } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  Clock,
  Flag,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { assessmentService } from '../../services/assessmentService';
import { useUiStore } from '../../store/uiStore';

export const AssessmentPage = () => {
  const { skillId } = useParams();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'diagnostic';
  const difficultyFilter = searchParams.get('difficulty') || 'all';
  const addToast = useUiStore((s) => s.addToast);

  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedReview, setMarkedReview] = useState({});
  const [practiceFeedback, setPracticeFeedback] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reviewData, setReviewData] = useState(null);
  const [error, setError] = useState('');

  const submittedRef = useRef(false);

  const startSession = async () => {
    setLoading(true);
    setError('');
    submittedRef.current = false;
    try {
      const att = await assessmentService.startAttempt(skillId, {
        mode,
        difficulty_filter: difficultyFilter,
      });
      setAttempt(att);
      const qs = await assessmentService.getQuestions(att.id);
      setQuestions(Array.isArray(qs) ? qs : []);

      if (att.mode !== 'practice') {
        const limitSec = (att.time_limit_minutes || 15) * 60;
        const elapsedSec = Math.floor((Date.now() - new Date(att.started_at).getTime()) / 1000);
        setSecondsLeft(Math.max(0, limitSec - elapsedSec));
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to start assessment.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    startSession();
  }, [skillId, mode, difficultyFilter]);

  const handleSubmit = async (autoTriggered = false) => {
    if (!attempt || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setConfirmOpen(false);
    try {
      const payload = questions.map((q) => ({
        question_id: q.id,
        selected_option_id: answers[q.id] || null,
      }));
      await assessmentService.submitAttempt(attempt.id, payload);
      const rev = await assessmentService.getAttemptReview(attempt.id);
      setReviewData(rev);
      if (autoTriggered) {
        addToast({ type: 'warning', title: 'Time expired', message: 'Your assessment was submitted automatically.' });
      }
    } catch (err) {
      submittedRef.current = false;
      setError(err.response?.data?.error?.message || 'Failed to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  // Countdown timer for timed & diagnostic modes
  useEffect(() => {
    if (secondsLeft === null || reviewData || attempt?.mode === 'practice') return;
    if (secondsLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s !== null ? Math.max(0, s - 1) : null));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, reviewData, attempt]);

  const handleCheckPractice = async (questionId) => {
    const selectedOptionId = answers[questionId];
    if (!selectedOptionId || !attempt) return;
    try {
      const res = await assessmentService.checkPracticeAnswer(attempt.id, questionId, selectedOptionId);
      setPracticeFeedback((prev) => ({ ...prev, [questionId]: res }));
    } catch {
      addToast({ type: 'error', title: 'Unable to verify answer' });
    }
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <PageWrapper title="Assessment Session">
        <div className="py-24 flex flex-col items-center gap-3">
          <Spinner size="lg" />
          <p className="text-sm text-[var(--text-muted)]">Preparing assessment questions...</p>
        </div>
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Assessment Session">
        <ErrorState message={error} onRetry={startSession} />
        <div className="pt-2">
          <Link to="/student/assessments">
            <Button variant="secondary" icon={ArrowLeft}>Back to Quiz Center</Button>
          </Link>
        </div>
      </PageWrapper>
    );
  }

  // Results & Analytics View
  if (reviewData) {
    const { attempt: att, questions: revQs, analytics } = reviewData;
    const correct = Number(att.correct_count || 0);
    const total = Number(att.questions_served || revQs.length || 0);
    const unanswered = analytics?.unanswered_count || 0;
    const incorrect = Math.max(0, total - correct - unanswered);

    return (
      <PageWrapper
        title="Assessment Results & Review"
        subtitle={analytics?.suggested_next_practice}
        action={
          <div className="flex gap-2">
            <Link to="/student/assessments">
              <Button variant="secondary" size="sm" icon={ArrowLeft}>Quiz Center</Button>
            </Link>
            <Link to="/student/roadmap">
              <Button size="sm">View Updated Roadmap</Button>
            </Link>
          </div>
        }
      >
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <p className="text-xs text-[var(--text-muted)]">Accuracy</p>
            <p className="text-2xl font-bold text-[#6658E8] mt-1">{att.skill_score ?? 0}%</p>
          </Card>
          <Card>
            <p className="text-xs text-[var(--text-muted)]">Correct</p>
            <p className="text-2xl font-bold text-[#12B891] mt-1">{correct}</p>
          </Card>
          <Card>
            <p className="text-xs text-[var(--text-muted)]">Incorrect</p>
            <p className="text-2xl font-bold text-[#E5484D] mt-1">{incorrect}</p>
          </Card>
          <Card>
            <p className="text-xs text-[var(--text-muted)]">Unanswered</p>
            <p className="text-2xl font-bold text-[#D9923B] mt-1">{unanswered}</p>
          </Card>
          <Card>
            <p className="text-xs text-[var(--text-muted)]">Time Spent</p>
            <p className="text-2xl font-bold mt-1">{att.time_spent_seconds ? formatTime(att.time_spent_seconds) : '—'}</p>
          </Card>
        </div>

        {/* Topic & Difficulty Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="Difficulty-Wise Performance">
            <div className="space-y-2.5">
              {(analytics?.difficulty_breakdown || []).map((d) => (
                <div key={d.difficulty} className="flex items-center justify-between text-sm p-2.5 rounded-lg bg-[var(--surface-subtle)]">
                  <span className="capitalize font-medium">{d.difficulty}</span>
                  <span className="font-semibold">{d.correct}/{d.total} ({d.accuracy}%)</span>
                </div>
              ))}
            </div>
          </Card>
          <Card title="Topic-Wise Performance">
            <div className="space-y-2.5">
              {(analytics?.topic_breakdown || []).map((t) => (
                <div key={t.topic} className="flex items-center justify-between text-sm p-2.5 rounded-lg bg-[var(--surface-subtle)]">
                  <span className="font-medium">{t.topic}</span>
                  <Badge variant={t.accuracy >= 70 ? 'teal' : 'coral'} size="sm">
                    {t.correct}/{t.total} ({t.accuracy}%)
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Question-by-question explanations */}
        <Card title="Detailed Question Review">
          <div className="space-y-4">
            {revQs.map((q, idx) => (
              <div key={q.question_id} className="p-4 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-subtle)] space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold">
                    Q{idx + 1}. {q.question_text}
                  </p>
                  <Badge variant={q.is_correct ? 'teal' : 'coral'} size="sm">
                    {q.is_correct ? 'Correct' : 'Incorrect'}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Your answer: <strong>{q.selected_option_text || 'Unanswered'}</strong> &bull; Correct answer:{' '}
                  <strong className="text-[#0E9374]">{q.correct_option_text}</strong>
                </p>
                {q.explanation && (
                  <p className="text-xs text-[var(--text-muted)] bg-[var(--surface-card)] p-3 rounded-lg border border-[var(--border-primary)]">
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>
      </PageWrapper>
    );
  }

  if (questions.length === 0) {
    return (
      <PageWrapper title="Assessment Session">
        <ErrorState message="No questions were returned for this assessment." />
      </PageWrapper>
    );
  }

  const currentQ = questions[currentIdx];
  const answeredCount = Object.values(answers).filter(Boolean).length;
  const currentFeedback = practiceFeedback[currentQ.id];

  return (
    <PageWrapper
      title={`Assessment (${attempt?.mode?.replace('_', ' ').toUpperCase() || 'DIAGNOSTIC'})`}
      subtitle={`Question ${currentIdx + 1} of ${questions.length} • ${answeredCount} answered`}
      action={
        <div className="flex items-center gap-3">
          {attempt?.mode !== 'practice' && secondsLeft !== null && (
            <div
              className={`px-3.5 py-2 rounded-lg border font-mono text-sm font-bold flex items-center gap-2 ${
                secondsLeft <= 60
                  ? 'border-[#E5484D] bg-[#E5484D]/10 text-[#E5484D]'
                  : 'border-[var(--border-primary)] bg-[var(--surface-card)]'
              }`}
            >
              <Clock size={16} />
              <span>{formatTime(secondsLeft)}</span>
            </div>
          )}
          <Button variant="teal" icon={Send} onClick={() => setConfirmOpen(true)}>
            Submit
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Question Card */}
        <Card className="lg:col-span-8 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="indigo" size="sm">Question {currentIdx + 1}</Badge>
            <div className="flex items-center gap-2">
              <Badge variant="neutral" size="sm">{currentQ.difficulty}</Badge>
              <button
                type="button"
                onClick={() => setMarkedReview((p) => ({ ...p, [currentQ.id]: !p[currentQ.id] }))}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex items-center gap-1 ${
                  markedReview[currentQ.id]
                    ? 'border-[#F4B45F] bg-[#F4B45F]/15 text-[#A96810]'
                    : 'border-[var(--border-primary)] text-[var(--text-muted)]'
                }`}
              >
                <Flag size={12} /> {markedReview[currentQ.id] ? 'Marked' : 'Mark for Review'}
              </button>
            </div>
          </div>

          <p className="text-base sm:text-lg font-semibold leading-relaxed text-[var(--text-primary)]">
            {currentQ.question_text}
          </p>

          <div className="space-y-2.5">
            {(currentQ.options || []).map((opt) => {
              const selected = answers[currentQ.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.id }))}
                  className={`w-full text-left p-4 rounded-xl border text-sm transition-all flex items-center gap-3 ${
                    selected
                      ? 'border-[#6658E8] bg-[#6658E8]/10 font-medium ring-1 ring-[#6658E8]/30'
                      : 'border-[var(--border-primary)] bg-[var(--surface-subtle)] hover:border-[#6658E8]/40'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border flex-shrink-0 ${
                      selected ? 'border-[#6658E8] bg-[#6658E8]' : 'border-[var(--text-muted)]'
                    }`}
                  />
                  <span>{opt.option_text}</span>
                </button>
              );
            })}
          </div>

          {attempt?.mode === 'practice' && answers[currentQ.id] && (
            <div className="pt-2 space-y-3">
              <Button variant="outline" size="sm" onClick={() => handleCheckPractice(currentQ.id)}>
                Check Answer &amp; Explanation
              </Button>
              {currentFeedback && (
                <div className="p-4 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-subtle)] space-y-1.5">
                  <p className={`text-xs font-bold flex items-center gap-1.5 ${currentFeedback.is_correct ? 'text-[#0E9374]' : 'text-[#E5484D]'}`}>
                    {currentFeedback.is_correct ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                    {currentFeedback.is_correct ? 'Correct!' : `Incorrect — Correct: ${currentFeedback.correct_option_text}`}
                  </p>
                  {currentFeedback.explanation && (
                    <p className="text-xs text-[var(--text-secondary)]">{currentFeedback.explanation}</p>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-[var(--border-primary)] flex items-center justify-between">
            <Button
              variant="secondary"
              size="sm"
              icon={ArrowLeft}
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              Previous
            </Button>
            <Button
              size="sm"
              icon={ArrowRight}
              disabled={currentIdx === questions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
            >
              Next
            </Button>
          </div>
        </Card>

        {/* Question Palette */}
        <Card className="lg:col-span-4 h-fit" title="Question Navigator">
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isAnswered = Boolean(answers[q.id]);
              const isFlagged = Boolean(markedReview[q.id]);
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 rounded-lg text-xs font-bold border transition-all ${
                    isCurrent
                      ? 'border-[#6658E8] ring-2 ring-[#6658E8]/30 bg-[#6658E8] text-white'
                      : isFlagged
                      ? 'border-[#F4B45F] bg-[#F4B45F]/20 text-[#A96810]'
                      : isAnswered
                      ? 'border-[#12B891] bg-[#12B891]/15 text-[#0E9374]'
                      : 'border-[var(--border-primary)] bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-[var(--border-primary)] space-y-1.5 text-xs text-[var(--text-muted)]">
            <p>Answered: {answeredCount} / {questions.length}</p>
            <p>Marked for Review: {Object.values(markedReview).filter(Boolean).length}</p>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Submit Assessment?"
        subtitle="Answers cannot be edited after submission."
      >
        <div className="space-y-4">
          {answeredCount < questions.length && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#FEF6E9] border border-[#F4B45F]/40 text-xs text-[#A96810]">
              <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
              <span>
                You have {questions.length - answeredCount} unanswered question(s).
              </span>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>Continue Reviewing</Button>
            <Button variant="teal" loading={submitting} onClick={() => handleSubmit(false)}>
              Confirm Submit
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
};

export default AssessmentPage;
