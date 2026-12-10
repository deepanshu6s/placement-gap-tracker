import React, { useEffect, useState } from 'react';
import {
  FolderGit2,
  Plus,
  ExternalLink,
  Trash2,
  Link2,
  FileCheck2,
} from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { evidenceService } from '../../services/evidenceService';
import { skillService } from '../../services/skillService';
import {
  EVIDENCE_TYPES,
  EVIDENCE_TYPE_LABELS,
  SOURCE_KIND_LABELS,
} from '../../utils/evidenceConstants';
import { useUiStore } from '../../store/uiStore';

export const EvidencePortfolioPage = () => {
  const addToast = useUiStore((s) => s.addToast);
  const [evidenceList, setEvidenceList] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [skillFilter, setSkillFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    skill_id: '',
    title: '',
    evidence_type: 'project',
    url: '',
    description: '',
    completion_date: new Date().toISOString().slice(0, 10),
  });

  const loadPortfolio = async () => {
    setLoading(true);
    setError('');
    try {
      const [ev, sk] = await Promise.all([
        evidenceService.getStudentEvidence(),
        skillService.getAllSkills(),
      ]);
      setEvidenceList(Array.isArray(ev) ? ev : []);
      const skillArr = Array.isArray(sk) ? sk : [];
      setSkills(skillArr);
      if (!form.skill_id && skillArr.length > 0) {
        setForm((prev) => ({ ...prev, skill_id: skillArr[0].id }));
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load Evidence Portfolio.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolio();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.skill_id || !form.title.trim() || !form.description.trim()) {
      addToast({ type: 'warning', title: 'Skill, title, and description are required' });
      return;
    }
    setSaving(true);
    try {
      await evidenceService.submitEvidence({
        skill_id: form.skill_id,
        title: form.title.trim(),
        evidence_type: form.evidence_type,
        url: form.url.trim() || null,
        description: form.description.trim(),
        completion_date: form.completion_date || null,
      });
      setModalOpen(false);
      setForm((prev) => ({ ...prev, title: '', url: '', description: '' }));
      addToast({ type: 'success', title: 'Evidence saved to portfolio' });
      await loadPortfolio();
    } catch (err) {
      addToast({ type: 'error', title: err.response?.data?.error?.message || 'Failed to save evidence' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await evidenceService.deleteEvidence(id);
      addToast({ type: 'info', title: 'Evidence removed' });
      await loadPortfolio();
    } catch {
      addToast({ type: 'error', title: 'Could not delete evidence' });
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Evidence Portfolio">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Evidence Portfolio">
        <ErrorState message={error} onRetry={loadPortfolio} />
      </PageWrapper>
    );
  }

  const filtered =
    skillFilter === 'all' ? evidenceList : evidenceList.filter((e) => e.skill_id === skillFilter);

  const externalCount = evidenceList.filter((e) => e.url || e.source_kind === 'external_link').length;
  const coveredSkills = new Set(evidenceList.map((e) => e.skill_id)).size;

  return (
    <PageWrapper
      title="Evidence Portfolio"
      subtitle="Attach projects, GitHub repositories, certifications, and assignments to substantiate your skills."
      action={
        <Button size="sm" icon={Plus} onClick={() => setModalOpen(true)}>
          Add Evidence
        </Button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Total Evidence Items</p>
          <p className="text-2xl font-bold text-[#6658E8] mt-1">{evidenceList.length}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Externally Linked</p>
          <p className="text-2xl font-bold text-[#12B891] mt-1">{externalCount}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Skills Supported</p>
          <p className="text-2xl font-bold mt-1">{coveredSkills}</p>
        </Card>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[var(--text-muted)]">
            Entries clearly distinguish external verifiable links from self-reported practical records.
          </p>
          <select
            aria-label="Filter evidence by skill"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="rounded-lg px-3 py-2 text-xs sm:text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
          >
            <option value="all">All Skills</option>
            {skills.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No evidence items yet"
          description="Add a GitHub repository, live demo, project, or certification linked to a skill."
          action={<Button size="sm" icon={Plus} onClick={() => setModalOpen(true)}>Add Evidence</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((ev) => {
            const sourceLabel = ev.url
              ? SOURCE_KIND_LABELS.external_link
              : SOURCE_KIND_LABELS[ev.source_kind] || SOURCE_KIND_LABELS.self_reported;
            return (
              <Card key={ev.id} hover className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold">{ev.title}</h3>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="indigo" size="sm">
                          {EVIDENCE_TYPE_LABELS[ev.evidence_type] || ev.evidence_type}
                        </Badge>
                        {ev.skill_name && <Badge variant="neutral" size="sm">{ev.skill_name}</Badge>}
                        <Badge variant={ev.url ? 'teal' : 'amber'} size="sm">
                          {ev.url ? <Link2 size={11} className="mr-1" /> : <FileCheck2 size={11} className="mr-1" />}
                          {sourceLabel}
                        </Badge>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${ev.title}`}
                      onClick={() => handleDelete(ev.id)}
                      className="p-1.5 rounded text-[#E5484D] hover:bg-[#E5484D]/10"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{ev.description}</p>
                </div>

                <div className="pt-3 border-t border-[var(--border-primary)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>{new Date(ev.created_at).toLocaleDateString()}</span>
                  {ev.url && (
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#6658E8] font-semibold hover:underline flex items-center gap-1"
                    >
                      Open Link <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Practical Evidence"
        subtitle="Link real work to a technical skill in your PathPilot profile."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="ev-skill" className="block text-xs font-medium mb-1">Related Skill</label>
            <select
              id="ev-skill"
              value={form.skill_id}
              onChange={(e) => setForm({ ...form, skill_id: e.target.value })}
              className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
            >
              {skills.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <Input
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Full-Stack Placement Tracker"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ev-type" className="block text-xs font-medium mb-1">Category</label>
              <select
                id="ev-type"
                value={form.evidence_type}
                onChange={(e) => setForm({ ...form, evidence_type: e.target.value })}
                className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
              >
                {EVIDENCE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <Input
              label="Completion Date"
              type="date"
              value={form.completion_date}
              onChange={(e) => setForm({ ...form, completion_date: e.target.value })}
            />
          </div>

          <Input
            label="Project or Certificate URL (Optional)"
            type="url"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="https://github.com/..."
          />

          <div>
            <label htmlFor="ev-desc" className="block text-xs font-medium mb-1">Description</label>
            <textarea
              id="ev-desc"
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
              placeholder="Describe architecture, tests, or outcomes..."
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Evidence</Button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
};

export default EvidencePortfolioPage;
