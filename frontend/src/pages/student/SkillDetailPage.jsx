import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ClipboardCheck,
  CheckCircle2,
  BookOpen,
  Code2,
  FolderGit2,
  Plus,
  ExternalLink,
} from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { skillService } from '../../services/skillService';
import { baselineService } from '../../services/baselineService';
import { taskProgressService } from '../../services/taskProgressService';
import { evidenceService } from '../../services/evidenceService';
import { EVIDENCE_TYPES, EVIDENCE_TYPE_LABELS } from '../../utils/evidenceConstants';
import { useUiStore } from '../../store/uiStore';

const TABS = [
  { id: 'overview', label: 'Overview & Why It Matters' },
  { id: 'learn', label: 'Learning Objectives & Resources' },
  { id: 'tasks', label: 'Practical Tasks' },
  { id: 'challenge', label: 'Mini Challenge' },
  { id: 'evidence', label: 'Evidence & Proof' },
];

export const SkillDetailPage = () => {
  const { skillId } = useParams();
  const addToast = useUiStore((s) => s.addToast);

  const [detail, setDetail] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingTaskKey, setSavingTaskKey] = useState(null);
  const [notesDrafts, setNotesDrafts] = useState({});

  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [submittingEvidence, setSubmittingEvidence] = useState(false);
  const [evForm, setEvForm] = useState({
    title: '',
    evidence_type: 'project',
    url: '',
    description: '',
  });

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await skillService.getSkillDetail(skillId);
      setDetail(data);
      const drafts = {};
      (data?.learning_tasks || []).forEach((t) => {
        drafts[t.task_key] = t.notes || '';
      });
      setNotesDrafts(drafts);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load skill workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [skillId]);

  const handleRatingChange = async (level) => {
    try {
      await baselineService.updateSkillRating(skillId, level);
      addToast({ type: 'success', title: 'Self-rating updated' });
      await loadDetail();
    } catch {
      addToast({ type: 'error', title: 'Could not update self-rating' });
    }
  };

  const handleTaskStatus = async (taskKey, status) => {
    setSavingTaskKey(taskKey);
    try {
      await taskProgressService.updateTaskProgress(skillId, taskKey, {
        status,
        notes: notesDrafts[taskKey] || '',
      });
      addToast({ type: 'success', title: 'Task progress saved' });
      await loadDetail();
    } catch {
      addToast({ type: 'error', title: 'Could not save task progress' });
    } finally {
      setSavingTaskKey(null);
    }
  };

  const handleSubmitEvidence = async (e) => {
    e.preventDefault();
    if (!evForm.title.trim() || !evForm.description.trim()) {
      addToast({ type: 'warning', title: 'Title and description are required' });
      return;
    }
    setSubmittingEvidence(true);
    try {
      await evidenceService.submitEvidence({
        skill_id: skillId,
        title: evForm.title.trim(),
        evidence_type: evForm.evidence_type,
        url: evForm.url.trim() || null,
        description: evForm.description.trim(),
      });
      setEvidenceModalOpen(false);
      setEvForm({ title: '', evidence_type: 'project', url: '', description: '' });
      addToast({ type: 'success', title: 'Evidence added to portfolio' });
      await loadDetail();
    } catch (err) {
      addToast({ type: 'error', title: err.response?.data?.error?.message || 'Failed to add evidence' });
    } finally {
      setSubmittingEvidence(false);
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Skill Workspace">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  if (error || !detail) {
    return (
      <PageWrapper title="Skill Workspace">
        <ErrorState message={error || 'Skill not found.'} onRetry={loadDetail} />
      </PageWrapper>
    );
  }

  const skill = detail.skill || {};
  const tasks = detail.learning_tasks || [];
  const evidences = detail.evidence || [];
  const resources = detail.resources || [];

  return (
    <PageWrapper
      title={skill.name || 'Skill Workspace'}
      subtitle={skill.description || 'Structured learning, practice tasks, and evidence workspace.'}
      action={
        <div className="flex items-center gap-2">
          <Link to="/student/skill-gaps">
            <Button variant="secondary" size="sm" icon={ArrowLeft}>Skill Gaps</Button>
          </Link>
          <Link to={`/student/assessments/${skillId}`}>
            <Button size="sm" icon={ClipboardCheck}>Take Diagnostic Quiz</Button>
          </Link>
        </div>
      }
    >
      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Category</p>
          <p className="text-base font-bold mt-1 uppercase">{skill.category || 'General'}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Verified Quiz Score</p>
          <p className="text-xl font-bold text-[#6658E8] mt-1">
            {detail.diagnostic_score !== null && detail.diagnostic_score !== undefined
              ? `${detail.diagnostic_score}%`
              : 'Not Assessed'}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Tasks Completed</p>
          <p className="text-xl font-bold text-[#12B891] mt-1">
            {tasks.filter((t) => t.status === 'completed').length}/{tasks.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Evidence Items</p>
          <p className="text-xl font-bold mt-1">{evidences.length}</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-primary)] pb-3" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-[#6658E8] text-white'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border border-[var(--border-primary)] hover:bg-[var(--surface-hover)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2" title="Why This Skill Matters">
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {detail.why_it_matters || skill.description}
            </p>
            {detail.prerequisites?.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Recommended Prerequisites
                </p>
                <div className="flex flex-wrap gap-2">
                  {detail.prerequisites.map((p) => (
                    <Badge key={p} variant="neutral">{p}</Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Card title="Self-Reported Baseline" subtitle="Helps prioritize your roadmap without replacing quiz verification.">
            <label htmlFor="skill-self-rating" className="block text-xs font-medium mb-2">
              Current familiarity level
            </label>
            <select
              id="skill-self-rating"
              value={detail.self_reported_level || 'basic'}
              onChange={(e) => handleRatingChange(e.target.value)}
              className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
            >
              <option value="not_familiar">Not familiar</option>
              <option value="beginner">Beginner</option>
              <option value="basic">Basic working knowledge</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </Card>
        </div>
      )}

      {activeTab === 'learn' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="What You Should Learn">
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              {(detail.objectives || ['Master core syntax and conceptual models', 'Apply in a real project']).map((obj) => (
                <li key={obj} className="flex items-start gap-2">
                  <CheckCircle2 size={16} className="text-[#12B891] mt-0.5 flex-shrink-0" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Curated Learning Resources">
            <ul className="space-y-3">
              {resources.map((res, idx) => (
                <li key={idx} className="p-3 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-subtle)] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium flex items-center gap-2">
                      <BookOpen size={14} className="text-[#6658E8]" />
                      {res.title || res.name}
                    </p>
                    {res.type && <p className="text-xs text-[var(--text-muted)]">{res.type}</p>}
                  </div>
                  {res.url && (
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#6658E8] hover:underline flex items-center gap-1"
                    >
                      Open <ExternalLink size={12} />
                    </a>
                  )}
                </li>
              ))}
              {resources.length === 0 && <p className="text-sm text-[var(--text-muted)]">No external links listed yet.</p>}
            </ul>
          </Card>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className="space-y-4">
          {tasks.map((task) => (
            <Card key={task.task_key}>
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{task.title}</h3>
                    <Badge
                      variant={
                        task.status === 'completed' ? 'teal' : task.status === 'in_progress' ? 'indigo' : 'neutral'
                      }
                      size="sm"
                    >
                      {task.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{task.description}</p>
                  <textarea
                    rows={2}
                    aria-label={`Notes for ${task.title}`}
                    placeholder="Add personal reflection or completion notes..."
                    value={notesDrafts[task.task_key] ?? ''}
                    onChange={(e) => setNotesDrafts({ ...notesDrafts, [task.task_key]: e.target.value })}
                    className="mt-2 w-full rounded-lg px-3 py-2 text-xs border border-[var(--border-primary)] bg-[var(--surface-input)]"
                  />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant={task.status === 'in_progress' ? 'primary' : 'secondary'}
                    disabled={savingTaskKey === task.task_key}
                    onClick={() => handleTaskStatus(task.task_key, 'in_progress')}
                  >
                    In Progress
                  </Button>
                  <Button
                    size="sm"
                    variant="teal"
                    disabled={savingTaskKey === task.task_key}
                    onClick={() => handleTaskStatus(task.task_key, 'completed')}
                  >
                    Mark Completed
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'challenge' && (
        <Card title="Applied Mini Challenge" badge={<Badge variant="violet">Hands-On</Badge>}>
          {detail.mini_challenge ? (
            <div className="space-y-4">
              <p className="text-sm font-semibold">{detail.mini_challenge.title}</p>
              <p className="text-sm text-[var(--text-secondary)]">{detail.mini_challenge.prompt || detail.mini_challenge.description}</p>
              {detail.mini_challenge.starterCode && (
                <pre className="p-4 rounded-xl bg-[#101828] text-slate-100 text-xs font-mono overflow-x-auto">
                  <code>{detail.mini_challenge.starterCode}</code>
                </pre>
              )}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-muted)] flex items-center gap-2">
              <Code2 size={16} /> Build a small practical project demonstrating this skill and attach it in the Evidence tab.
            </p>
          )}
        </Card>
      )}

      {activeTab === 'evidence' && (
        <Card
          title="Practical Evidence Linked to This Skill"
          action={
            <Button size="sm" icon={Plus} onClick={() => setEvidenceModalOpen(true)}>
              Add Evidence
            </Button>
          }
        >
          {evidences.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No practical evidence submitted for this skill yet.</p>
          ) : (
            <div className="space-y-3">
              {evidences.map((ev) => (
                <div key={ev.id} className="p-4 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-subtle)] flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <FolderGit2 size={15} className="text-[#6658E8]" />
                      <span className="font-semibold text-sm">{ev.title}</span>
                      <Badge variant="indigo" size="sm">
                        {EVIDENCE_TYPE_LABELS[ev.evidence_type] || ev.evidence_type}
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{ev.description}</p>
                  </div>
                  {ev.url && (
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#6658E8] hover:underline flex items-center gap-1 flex-shrink-0"
                    >
                      View <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <Modal
        isOpen={evidenceModalOpen}
        onClose={() => setEvidenceModalOpen(false)}
        title={`Add Evidence for ${skill.name}`}
        subtitle="Attach a project, repository, certification, or assignment."
      >
        <form onSubmit={handleSubmitEvidence} className="space-y-4">
          <Input
            label="Title"
            required
            value={evForm.title}
            onChange={(e) => setEvForm({ ...evForm, title: e.target.value })}
            placeholder="e.g. REST API with PostgreSQL Indexing"
          />
          <div>
            <label htmlFor="skill-ev-type" className="block text-xs sm:text-sm font-medium mb-1.5">
              Evidence Category
            </label>
            <select
              id="skill-ev-type"
              value={evForm.evidence_type}
              onChange={(e) => setEvForm({ ...evForm, evidence_type: e.target.value })}
              className="w-full rounded-lg px-3.5 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
            >
              {EVIDENCE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <Input
            label="Project or Certificate URL (Optional)"
            type="url"
            value={evForm.url}
            onChange={(e) => setEvForm({ ...evForm, url: e.target.value })}
            placeholder="https://github.com/..."
          />
          <div>
            <label htmlFor="skill-ev-desc" className="block text-xs sm:text-sm font-medium mb-1.5">
              Description
            </label>
            <textarea
              id="skill-ev-desc"
              required
              rows={3}
              value={evForm.description}
              onChange={(e) => setEvForm({ ...evForm, description: e.target.value })}
              className="w-full rounded-lg px-3.5 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
              placeholder="Summarize what you built, tested, or learned..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEvidenceModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submittingEvidence}>Save Evidence</Button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
};

export default SkillDetailPage;
