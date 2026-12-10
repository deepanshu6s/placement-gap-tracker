import React, { useEffect, useState } from 'react';
import { Code2, Plus, CheckCircle2, RotateCcw, ExternalLink } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { dsaService } from '../../services/dsaService';
import { useUiStore } from '../../store/uiStore';

export const DsaStudioPage = () => {
  const addToast = useUiStore((s) => s.addToast);
  const [studio, setStudio] = useState(null);
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [probForm, setProbForm] = useState({ title: '', difficulty: 'medium', source_url: '' });
  const [editProb, setEditProb] = useState(null);
  const [notesForm, setNotesForm] = useState({
    status: 'solved',
    time_complexity: 'O(N)',
    space_complexity: 'O(1)',
    confidence_rating: 4,
    needs_revision: false,
    approach_notes: '',
  });

  const loadStudio = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dsaService.getTopics();
      setStudio(data);
      if (!selectedTopicId && data?.topics?.length > 0) {
        setSelectedTopicId(data.topics[0].id);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load DSA Practice Studio.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudio();
  }, []);

  const activeTopic = studio?.topics?.find((t) => t.id === selectedTopicId) || studio?.topics?.[0];

  const handleAddProblem = async (e) => {
    e.preventDefault();
    if (!activeTopic || !probForm.title.trim()) return;
    try {
      await dsaService.addProblem({
        topic_id: activeTopic.id,
        title: probForm.title.trim(),
        difficulty: probForm.difficulty,
        source_url: probForm.source_url.trim() || null,
      });
      setAddOpen(false);
      setProbForm({ title: '', difficulty: 'medium', source_url: '' });
      addToast({ type: 'success', title: 'Problem added to topic' });
      await loadStudio();
    } catch {
      addToast({ type: 'error', title: 'Could not add problem' });
    }
  };

  const openEditProgress = (problem) => {
    setEditProb(problem);
    setNotesForm({
      status: problem.status || 'solved',
      time_complexity: problem.time_complexity || '',
      space_complexity: problem.space_complexity || '',
      confidence_rating: problem.confidence_rating || 4,
      needs_revision: Boolean(problem.needs_revision),
      approach_notes: problem.approach_notes || '',
    });
  };

  const handleSaveProgress = async (e) => {
    e.preventDefault();
    if (!editProb) return;
    try {
      await dsaService.updateProblemProgress(editProb.id, notesForm);
      setEditProb(null);
      addToast({ type: 'success', title: 'DSA progress updated' });
      await loadStudio();
    } catch {
      addToast({ type: 'error', title: 'Could not save DSA progress' });
    }
  };

  if (loading) {
    return (
      <PageWrapper title="DSA Practice Studio">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="DSA Practice Studio">
        <ErrorState message={error} onRetry={loadStudio} />
      </PageWrapper>
    );
  }

  const summary = studio?.summary || {};

  return (
    <PageWrapper
      title="DSA Practice Studio"
      subtitle="Topic-wise problem log, complexity notes, and revision tracking—kept separate from your role readiness score."
      action={<Badge variant="indigo">17 Core Topics</Badge>}
    >
      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Solved Problems</p>
          <p className="text-2xl font-bold text-[#12B891] mt-1">
            {summary.solved_count || 0} / {summary.total_problems || 0}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Easy / Medium / Hard</p>
          <p className="text-lg font-bold mt-1">
            {summary.by_difficulty?.easy || 0} / {summary.by_difficulty?.medium || 0} / {summary.by_difficulty?.hard || 0}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Marked for Revision</p>
          <p className="text-2xl font-bold text-[#F4B45F] mt-1">{summary.revision_count || 0}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Topics Covered</p>
          <p className="text-2xl font-bold text-[#6658E8] mt-1">{summary.total_topics || 0}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Topic Sidebar */}
        <Card className="lg:col-span-4 p-4" title="DSA Topics">
          <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
            {(studio?.topics || []).map((t) => {
              const active = activeTopic?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTopicId(t.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg border text-sm flex items-center justify-between gap-2 transition-colors ${
                    active
                      ? 'border-[#6658E8] bg-[#6658E8]/10 text-[#6658E8] font-semibold'
                      : 'border-transparent hover:bg-[var(--surface-hover)] text-[var(--text-primary)]'
                  }`}
                >
                  <span className="truncate">{t.name}</span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {t.solved_count}/{t.problems.length}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Topic Detail & Problems */}
        <div className="lg:col-span-8 space-y-6">
          {activeTopic && (
            <>
              <Card
                title={activeTopic.name}
                subtitle={activeTopic.description}
                badge={<Badge variant="neutral">{activeTopic.difficulty}</Badge>}
                action={
                  <Button size="sm" icon={Plus} onClick={() => setAddOpen(true)}>
                    Add Problem
                  </Button>
                }
              >
                {activeTopic.learning_checklist?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                      Pattern Checklist
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeTopic.learning_checklist.map((item) => (
                        <Badge key={item} variant="indigo" size="sm">{item}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5 pt-2">
                  {activeTopic.problems.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Code2 size={15} className="text-[#6658E8]" />
                          <span className="text-sm font-semibold">{p.title}</span>
                          <Badge
                            variant={p.difficulty === 'easy' ? 'teal' : p.difficulty === 'medium' ? 'amber' : 'coral'}
                            size="sm"
                          >
                            {p.difficulty}
                          </Badge>
                          {p.status === 'solved' && (
                            <Badge variant="teal" size="sm">
                              <CheckCircle2 size={11} className="mr-1" /> Solved
                            </Badge>
                          )}
                          {p.needs_revision && (
                            <Badge variant="warning" size="sm">
                              <RotateCcw size={11} className="mr-1" /> Revise
                            </Badge>
                          )}
                        </div>
                        {(p.time_complexity || p.approach_notes) && (
                          <p className="text-xs text-[var(--text-muted)]">
                            {p.time_complexity && `Time: ${p.time_complexity} `}
                            {p.space_complexity && `• Space: ${p.space_complexity} `}
                            {p.approach_notes && `— ${p.approach_notes}`}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {p.source_url && (
                          <a
                            href={p.source_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-[#6658E8] hover:underline flex items-center gap-1"
                          >
                            Link <ExternalLink size={12} />
                          </a>
                        )}
                        <Button variant="secondary" size="sm" onClick={() => openEditProgress(p)}>
                          Log Attempt
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}
        </div>
      </div>

      {/* Add Problem Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add Practice Problem">
        <form onSubmit={handleAddProblem} className="space-y-4">
          <Input
            label="Problem Title"
            required
            value={probForm.title}
            onChange={(e) => setProbForm({ ...probForm, title: e.target.value })}
            placeholder="e.g. Maximum Subarray (Kadane)"
          />
          <div>
            <label htmlFor="dsa-add-diff" className="block text-xs font-medium mb-1.5">Difficulty</label>
            <select
              id="dsa-add-diff"
              value={probForm.difficulty}
              onChange={(e) => setProbForm({ ...probForm, difficulty: e.target.value })}
              className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <Input
            label="Problem URL (Optional)"
            type="url"
            value={probForm.source_url}
            onChange={(e) => setProbForm({ ...probForm, source_url: e.target.value })}
            placeholder="https://leetcode.com/problems/..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Add Problem</Button>
          </div>
        </form>
      </Modal>

      {/* Log Progress Modal */}
      <Modal
        isOpen={Boolean(editProb)}
        onClose={() => setEditProb(null)}
        title={editProb?.title || 'Log Problem Attempt'}
      >
        <form onSubmit={handleSaveProgress} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dsa-status" className="block text-xs font-medium mb-1">Status</label>
              <select
                id="dsa-status"
                value={notesForm.status}
                onChange={(e) => setNotesForm({ ...notesForm, status: e.target.value })}
                className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
              >
                <option value="unsolved">Unsolved</option>
                <option value="attempted">Attempted</option>
                <option value="solved">Solved</option>
              </select>
            </div>
            <div>
              <label htmlFor="dsa-conf" className="block text-xs font-medium mb-1">Confidence (1–5)</label>
              <select
                id="dsa-conf"
                value={notesForm.confidence_rating}
                onChange={(e) => setNotesForm({ ...notesForm, confidence_rating: Number(e.target.value) })}
                className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
              >
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Time Complexity"
              value={notesForm.time_complexity}
              onChange={(e) => setNotesForm({ ...notesForm, time_complexity: e.target.value })}
              placeholder="O(N)"
            />
            <Input
              label="Space Complexity"
              value={notesForm.space_complexity}
              onChange={(e) => setNotesForm({ ...notesForm, space_complexity: e.target.value })}
              placeholder="O(1)"
            />
          </div>

          <div>
            <label htmlFor="dsa-notes" className="block text-xs font-medium mb-1">Approach Notes</label>
            <textarea
              id="dsa-notes"
              rows={3}
              value={notesForm.approach_notes}
              onChange={(e) => setNotesForm({ ...notesForm, approach_notes: e.target.value })}
              className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
              placeholder="Key insight, edge cases, or pattern..."
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={notesForm.needs_revision}
              onChange={(e) => setNotesForm({ ...notesForm, needs_revision: e.target.checked })}
            />
            Flag for revision reminder
          </label>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditProb(null)}>Cancel</Button>
            <Button type="submit">Save Progress</Button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
};

export default DsaStudioPage;
