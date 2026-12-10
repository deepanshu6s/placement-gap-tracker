import React, { useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, Plus, Trash2, MessageSquareCode } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { interviewService } from '../../services/interviewService';
import { useUiStore } from '../../store/uiStore';

export const InterviewPrepPage = () => {
  const addToast = useUiStore((s) => s.addToast);
  const [tab, setTab] = useState('questions');
  const [questions, setQuestions] = useState([]);
  const [mocks, setMocks] = useState([]);
  const [stars, setStars] = useState([]);
  const [catFilter, setCatFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [mockModalOpen, setMockModalOpen] = useState(false);
  const [mockForm, setMockForm] = useState({
    interview_date: new Date().toISOString().slice(0, 10),
    interview_type: 'Technical',
    questions_asked: '',
    went_well: '',
    weak_areas: '',
    follow_up_plan: '',
    self_rating: 3,
  });

  const [starModalOpen, setStarModalOpen] = useState(false);
  const [starForm, setStarForm] = useState({
    prompt_title: '',
    situation: '',
    task: '',
    action: '',
    result: '',
    linked_project: '',
    is_ready: false,
  });

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [q, m, s] = await Promise.all([
        interviewService.getQuestions(),
        interviewService.getMocks(),
        interviewService.getStarEntries(),
      ]);
      setQuestions(Array.isArray(q) ? q : []);
      setMocks(Array.isArray(m) ? m : []);
      setStars(Array.isArray(s) ? s : []);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load Interview Preparation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleQuestionFlag = async (q, field) => {
    try {
      await interviewService.updateQuestionProgress(q.id, {
        is_bookmarked: field === 'is_bookmarked' ? !q.is_bookmarked : q.is_bookmarked,
        is_practiced: field === 'is_practiced' ? !q.is_practiced : q.is_practiced,
      });
      await loadAll();
    } catch {
      addToast({ type: 'error', title: 'Could not update question status' });
    }
  };

  const handleSaveMock = async (e) => {
    e.preventDefault();
    try {
      await interviewService.createMock({
        ...mockForm,
        self_rating: Number(mockForm.self_rating),
      });
      setMockModalOpen(false);
      addToast({ type: 'success', title: 'Mock interview logged' });
      await loadAll();
    } catch {
      addToast({ type: 'error', title: 'Could not save mock interview' });
    }
  };

  const handleSaveStar = async (e) => {
    e.preventDefault();
    try {
      await interviewService.saveStarEntry(starForm);
      setStarModalOpen(false);
      setStarForm({
        prompt_title: '',
        situation: '',
        task: '',
        action: '',
        result: '',
        linked_project: '',
        is_ready: false,
      });
      addToast({ type: 'success', title: 'STAR story saved' });
      await loadAll();
    } catch {
      addToast({ type: 'error', title: 'Could not save STAR story' });
    }
  };

  const handleDeleteStar = async (id) => {
    try {
      await interviewService.deleteStarEntry(id);
      addToast({ type: 'info', title: 'STAR story deleted' });
      await loadAll();
    } catch {
      addToast({ type: 'error', title: 'Could not delete entry' });
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Technical Interview Preparation">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Technical Interview Preparation">
        <ErrorState message={error} onRetry={loadAll} />
      </PageWrapper>
    );
  }

  const categories = ['all', ...Array.from(new Set(questions.map((q) => q.category)))];
  const filteredQuestions = catFilter === 'all' ? questions : questions.filter((q) => q.category === catFilter);

  return (
    <PageWrapper
      title="Technical Interview Preparation"
      subtitle="Master core interview questions, track self-paced mock sessions, and structure behavioral STAR responses."
    >
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-primary)] pb-3">
        {[
          { id: 'questions', label: `Question Bank (${questions.length})` },
          { id: 'mocks', label: `Mock Interviews (${mocks.length})` },
          { id: 'star', label: `STAR Behavioral Builder (${stars.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              tab === t.id
                ? 'bg-[#6658E8] text-white'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border border-[var(--border-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'questions' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium border ${
                  catFilter === cat
                    ? 'bg-[#6658E8]/10 border-[#6658E8] text-[#6658E8]'
                    : 'border-[var(--border-primary)] text-[var(--text-muted)]'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredQuestions.map((q) => (
              <Card key={q.id} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="indigo" size="sm">{q.category}</Badge>
                      <Badge variant={q.difficulty === 'easy' ? 'teal' : q.difficulty === 'hard' ? 'coral' : 'amber'} size="sm">
                        {q.difficulty}
                      </Badge>
                    </div>
                    <h3 className="text-base font-semibold">{q.question_text}</h3>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant={q.is_bookmarked ? 'primary' : 'secondary'}
                      icon={Bookmark}
                      onClick={() => toggleQuestionFlag(q, 'is_bookmarked')}
                    >
                      {q.is_bookmarked ? 'Saved' : 'Bookmark'}
                    </Button>
                    <Button
                      size="sm"
                      variant={q.is_practiced ? 'teal' : 'secondary'}
                      icon={CheckCircle2}
                      onClick={() => toggleQuestionFlag(q, 'is_practiced')}
                    >
                      {q.is_practiced ? 'Practiced' : 'Mark Practiced'}
                    </Button>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-primary)] text-xs sm:text-sm space-y-1.5">
                  <p><strong>Key Talking Points:</strong> {q.answer_guide}</p>
                  {q.common_mistakes && (
                    <p className="text-[var(--text-muted)]"><strong>Common Mistake:</strong> {q.common_mistakes}</p>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'mocks' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" icon={Plus} onClick={() => setMockModalOpen(true)}>
              Log Mock Session
            </Button>
          </div>
          {mocks.length === 0 ? (
            <Card>
              <p className="text-sm text-[var(--text-muted)] flex items-center gap-2">
                <MessageSquareCode size={16} /> No mock interviews logged yet. Record your self-evaluation after practicing.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {mocks.map((m) => (
                <Card key={m.id}>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="indigo">{m.interview_type}</Badge>
                      <span className="text-xs text-[var(--text-muted)]">{String(m.interview_date).slice(0, 10)}</span>
                    </div>
                    <Badge variant="teal">Self-Rating: {m.self_rating}/5</Badge>
                  </div>
                  {m.questions_asked && <p className="text-sm font-medium">{m.questions_asked}</p>}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 text-xs text-[var(--text-secondary)]">
                    <p><strong>Went well:</strong> {m.went_well || '—'}</p>
                    <p><strong>Weak areas:</strong> {m.weak_areas || '—'}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'star' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" icon={Plus} onClick={() => setStarModalOpen(true)}>
              New STAR Story
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stars.map((s) => (
              <Card key={s.id}>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-semibold text-sm">{s.prompt_title}</h3>
                    {s.linked_project && <p className="text-xs text-[var(--text-muted)]">Project: {s.linked_project}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={s.is_ready ? 'teal' : 'amber'} size="sm">
                      {s.is_ready ? 'Ready' : 'Draft'}
                    </Badge>
                    <button
                      type="button"
                      aria-label="Delete STAR story"
                      onClick={() => handleDeleteStar(s.id)}
                      className="p-1 text-[#E5484D] hover:bg-[#E5484D]/10 rounded"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                  <p><strong>S:</strong> {s.situation}</p>
                  <p><strong>T:</strong> {s.task}</p>
                  <p><strong>A:</strong> {s.action}</p>
                  <p><strong>R:</strong> {s.result}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Mock Interview Modal */}
      <Modal isOpen={mockModalOpen} onClose={() => setMockModalOpen(false)} title="Log Mock Interview Session">
        <form onSubmit={handleSaveMock} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Date"
              type="date"
              value={mockForm.interview_date}
              onChange={(e) => setMockForm({ ...mockForm, interview_date: e.target.value })}
            />
            <Input
              label="Interview Type"
              value={mockForm.interview_type}
              onChange={(e) => setMockForm({ ...mockForm, interview_type: e.target.value })}
              placeholder="Technical / HR / System Design"
            />
          </div>
          <Input
            label="Questions Covered"
            value={mockForm.questions_asked}
            onChange={(e) => setMockForm({ ...mockForm, questions_asked: e.target.value })}
          />
          <Input
            label="What Went Well"
            value={mockForm.went_well}
            onChange={(e) => setMockForm({ ...mockForm, went_well: e.target.value })}
          />
          <Input
            label="Weak Areas / Follow-Up"
            value={mockForm.weak_areas}
            onChange={(e) => setMockForm({ ...mockForm, weak_areas: e.target.value })}
          />
          <div>
            <label htmlFor="mock-rating" className="block text-xs font-medium mb-1">Self-Rating (1–5)</label>
            <select
              id="mock-rating"
              value={mockForm.self_rating}
              onChange={(e) => setMockForm({ ...mockForm, self_rating: Number(e.target.value) })}
              className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
            >
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setMockModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Session</Button>
          </div>
        </form>
      </Modal>

      {/* STAR Modal */}
      <Modal isOpen={starModalOpen} onClose={() => setStarModalOpen(false)} title="Create STAR Behavioral Story">
        <form onSubmit={handleSaveStar} className="space-y-3">
          <Input
            label="Prompt / Question Title"
            required
            value={starForm.prompt_title}
            onChange={(e) => setStarForm({ ...starForm, prompt_title: e.target.value })}
            placeholder="e.g. Resolved a critical production bug under deadline"
          />
          <Input
            label="Linked Project (Optional)"
            value={starForm.linked_project}
            onChange={(e) => setStarForm({ ...starForm, linked_project: e.target.value })}
          />
          <Input label="Situation" value={starForm.situation} onChange={(e) => setStarForm({ ...starForm, situation: e.target.value })} />
          <Input label="Task" value={starForm.task} onChange={(e) => setStarForm({ ...starForm, task: e.target.value })} />
          <Input label="Action" value={starForm.action} onChange={(e) => setStarForm({ ...starForm, action: e.target.value })} />
          <Input label="Result" value={starForm.result} onChange={(e) => setStarForm({ ...starForm, result: e.target.value })} />
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={starForm.is_ready}
              onChange={(e) => setStarForm({ ...starForm, is_ready: e.target.checked })}
            />
            Mark story as interview-ready
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setStarModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Story</Button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
};

export default InterviewPrepPage;
