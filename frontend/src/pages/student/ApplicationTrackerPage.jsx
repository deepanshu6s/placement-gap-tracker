import React, { useEffect, useState } from 'react';
import { Plus, Send, Trash2, ExternalLink } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { applicationService } from '../../services/applicationService';
import { useUiStore } from '../../store/uiStore';

const STAGES = [
  { value: 'interested', label: 'Interested', badge: 'neutral' },
  { value: 'preparing', label: 'Preparing', badge: 'indigo' },
  { value: 'applied', label: 'Applied', badge: 'violet' },
  { value: 'online_assessment', label: 'Online Assessment', badge: 'amber' },
  { value: 'technical_interview', label: 'Technical Interview', badge: 'indigo' },
  { value: 'hr_interview', label: 'HR Interview', badge: 'violet' },
  { value: 'offer', label: 'Offer', badge: 'teal' },
  { value: 'rejected', label: 'Rejected', badge: 'coral' },
  { value: 'withdrawn', label: 'Withdrawn', badge: 'neutral' },
];

export const ApplicationTrackerPage = () => {
  const addToast = useUiStore((s) => s.addToast);
  const [data, setData] = useState({ items: [], stage_counts: {} });
  const [stageFilter, setStageFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    company_name: '',
    role_title: '',
    stage: 'applied',
    application_date: new Date().toISOString().slice(0, 10),
    interview_date: '',
    source: 'Campus Placement',
    application_url: '',
    next_action: '',
    notes: '',
  });

  const loadApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await applicationService.list();
      setData(res || { items: [], stage_counts: {} });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load Application Tracker.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await applicationService.create({
        ...form,
        interview_date: form.interview_date || null,
      });
      setModalOpen(false);
      setForm({
        company_name: '',
        role_title: '',
        stage: 'applied',
        application_date: new Date().toISOString().slice(0, 10),
        interview_date: '',
        source: 'Campus Placement',
        application_url: '',
        next_action: '',
        notes: '',
      });
      addToast({ type: 'success', title: 'Application added' });
      await loadApplications();
    } catch {
      addToast({ type: 'error', title: 'Failed to save application' });
    }
  };

  const handleStageChange = async (id, stage) => {
    try {
      await applicationService.update(id, { stage });
      addToast({ type: 'success', title: 'Stage updated' });
      await loadApplications();
    } catch {
      addToast({ type: 'error', title: 'Could not update stage' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await applicationService.remove(id);
      addToast({ type: 'info', title: 'Application removed' });
      await loadApplications();
    } catch {
      addToast({ type: 'error', title: 'Could not delete application' });
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Placement Application Tracker">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Placement Application Tracker">
        <ErrorState message={error} onRetry={loadApplications} />
      </PageWrapper>
    );
  }

  const items = data.items || [];
  const filtered = stageFilter === 'all' ? items : items.filter((i) => i.stage === stageFilter);

  return (
    <PageWrapper
      title="Placement Application Tracker"
      subtitle="Manually track your personal job and campus placement applications, OA dates, and interview stages."
      action={
        <Button size="sm" icon={Plus} onClick={() => setModalOpen(true)}>
          Add Application
        </Button>
      }
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Total Tracked</p>
          <p className="text-2xl font-bold mt-1">{items.length}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Active Interviews / OA</p>
          <p className="text-2xl font-bold text-[#6658E8] mt-1">
            {(data.stage_counts?.online_assessment || 0) +
              (data.stage_counts?.technical_interview || 0) +
              (data.stage_counts?.hr_interview || 0)}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Applied</p>
          <p className="text-2xl font-bold mt-1">{data.stage_counts?.applied || 0}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Offers</p>
          <p className="text-2xl font-bold text-[#12B891] mt-1">{data.stage_counts?.offer || 0}</p>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStageFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
            stageFilter === 'all'
              ? 'bg-[#6658E8] text-white border-[#6658E8]'
              : 'bg-[var(--surface-card)] border-[var(--border-primary)] text-[var(--text-secondary)]'
          }`}
        >
          All ({items.length})
        </button>
        {STAGES.map((st) => (
          <button
            key={st.value}
            type="button"
            onClick={() => setStageFilter(st.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              stageFilter === st.value
                ? 'bg-[#6658E8] text-white border-[#6658E8]'
                : 'bg-[var(--surface-card)] border-[var(--border-primary)] text-[var(--text-secondary)]'
            }`}
          >
            {st.label} ({data.stage_counts?.[st.value] || 0})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No applications in this stage"
          description="Add a company and role you are targeting or have applied to."
          action={<Button size="sm" icon={Plus} onClick={() => setModalOpen(true)}>Add Application</Button>}
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[var(--border-primary)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4">Company</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Stage</th>
                  <th className="py-2.5 px-4">Interview / OA Date</th>
                  <th className="py-2.5 px-4">Next Action</th>
                  <th className="py-2.5 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-primary)]">
                {filtered.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3 pr-4 font-semibold">
                      <div className="flex items-center gap-1.5">
                        <span>{app.company_name}</span>
                        {app.application_url && (
                          <a href={app.application_url} target="_blank" rel="noreferrer" aria-label="Open job link">
                            <ExternalLink size={12} className="text-[#6658E8]" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">{app.role_title}</td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Stage for ${app.company_name}`}
                        value={app.stage}
                        onChange={(e) => handleStageChange(app.id, e.target.value)}
                        className="rounded-lg px-2 py-1 text-xs border border-[var(--border-primary)] bg-[var(--surface-input)]"
                      >
                        {STAGES.map((st) => (
                          <option key={st.value} value={st.value}>{st.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--text-muted)]">
                      {app.interview_date ? String(app.interview_date).slice(0, 10) : '—'}
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                      {app.next_action || '—'}
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <button
                        type="button"
                        aria-label={`Delete ${app.company_name}`}
                        onClick={() => handleDelete(app.id)}
                        className="p-1.5 rounded text-[#E5484D] hover:bg-[#E5484D]/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Placement Application">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Company Name"
              required
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              placeholder="e.g. Acme Systems"
            />
            <Input
              label="Role Title"
              required
              value={form.role_title}
              onChange={(e) => setForm({ ...form, role_title: e.target.value })}
              placeholder="e.g. Software Engineer Intern"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="app-stage" className="block text-xs font-medium mb-1">Stage</label>
              <select
                id="app-stage"
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value })}
                className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
              >
                {STAGES.map((st) => <option key={st.value} value={st.value}>{st.label}</option>)}
              </select>
            </div>
            <Input
              label="Source"
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Application Date"
              type="date"
              value={form.application_date}
              onChange={(e) => setForm({ ...form, application_date: e.target.value })}
            />
            <Input
              label="Interview / OA Date"
              type="date"
              value={form.interview_date}
              onChange={(e) => setForm({ ...form, interview_date: e.target.value })}
            />
          </div>
          <Input
            label="Next Action"
            value={form.next_action}
            onChange={(e) => setForm({ ...form, next_action: e.target.value })}
            placeholder="e.g. Review SQL joins before OA"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Application</Button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
};

export default ApplicationTrackerPage;
