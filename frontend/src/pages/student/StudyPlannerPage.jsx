import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Plus, Flame, Clock, CheckCircle2, Trash2 } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { plannerService } from '../../services/plannerService';
import { preparationService } from '../../services/preparationService';
import { useUiStore } from '../../store/uiStore';

const STATUS_BADGE = {
  scheduled: 'indigo',
  completed: 'teal',
  missed: 'coral',
  rescheduled: 'amber',
};

export const StudyPlannerPage = () => {
  const addToast = useUiStore((s) => s.addToast);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [targetHoursInput, setTargetHoursInput] = useState('12');

  const [taskForm, setTaskForm] = useState({
    title: '',
    subject: 'DSA',
    planned_date: new Date().toISOString().slice(0, 10),
    duration_minutes: 60,
    notes: '',
  });

  const [sessionForm, setSessionForm] = useState({
    activity_type: 'practice',
    duration_hours: 1.5,
    activity_date: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const loadPlanner = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await plannerService.getOverview();
      setData(res);
      setTargetHoursInput(String(res.weekly_hours_target || 12));
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load Study Planner.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlanner();
  }, []);

  // Build 7-day calendar strip around selectedDate
  const weekDays = useMemo(() => {
    const base = new Date(selectedDate + 'T00:00:00');
    const start = new Date(base);
    start.setDate(base.getDate() - base.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d.toISOString().slice(0, 10);
    });
  }, [selectedDate]);

  const handleSaveTarget = async (e) => {
    e.preventDefault();
    try {
      await plannerService.updateTarget(Number(targetHoursInput));
      addToast({ type: 'success', title: 'Weekly target updated' });
      await loadPlanner();
    } catch {
      addToast({ type: 'error', title: 'Invalid weekly target' });
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await plannerService.createTask(taskForm);
      setTaskModalOpen(false);
      setTaskForm({
        title: '',
        subject: 'DSA',
        planned_date: selectedDate,
        duration_minutes: 60,
        notes: '',
      });
      addToast({ type: 'success', title: 'Study task scheduled' });
      await loadPlanner();
    } catch {
      addToast({ type: 'error', title: 'Failed to schedule task' });
    }
  };

  const handleTaskStatus = async (taskId, status) => {
    try {
      await plannerService.updateTask(taskId, { status });
      addToast({ type: 'success', title: `Marked ${status}` });
      await loadPlanner();
    } catch {
      addToast({ type: 'error', title: 'Could not update task' });
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await plannerService.deleteTask(taskId);
      addToast({ type: 'info', title: 'Task deleted' });
      await loadPlanner();
    } catch {
      addToast({ type: 'error', title: 'Could not delete task' });
    }
  };

  const handleLogSession = async (e) => {
    e.preventDefault();
    try {
      await preparationService.logActivity({
        ...sessionForm,
        duration_hours: Number(sessionForm.duration_hours),
      });
      setSessionModalOpen(false);
      addToast({ type: 'success', title: 'Study session logged' });
      await loadPlanner();
    } catch {
      addToast({ type: 'error', title: 'Could not log session' });
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Study Planner">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Study Planner">
        <ErrorState message={error} onRetry={loadPlanner} />
      </PageWrapper>
    );
  }

  const tasks = data?.tasks || [];
  const dayTasks = tasks.filter((t) => String(t.planned_date).slice(0, 10) === selectedDate);
  const pct = Math.min(100, Math.round(((data?.weekly_hours_logged || 0) / (data?.weekly_hours_target || 12)) * 100));

  return (
    <PageWrapper
      title="Study Planner & Preparation Log"
      subtitle="Schedule weekly study blocks, log completed sessions, and track your consistency streak."
      action={
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={Clock} onClick={() => setSessionModalOpen(true)}>
            Log Session
          </Button>
          <Button size="sm" icon={Plus} onClick={() => setTaskModalOpen(true)}>
            Schedule Task
          </Button>
        </div>
      }
    >
      {/* Top KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Weekly Target Progress</p>
          <p className="text-2xl font-bold text-[#6658E8] mt-1">
            {data?.weekly_hours_logged || 0}h / {data?.weekly_hours_target || 12}h ({pct}%)
          </p>
          <div className="mt-2 h-2 rounded-full bg-[var(--surface-hover)] overflow-hidden">
            <div className="h-full bg-[#6658E8]" style={{ width: `${pct}%` }} />
          </div>
        </Card>

        <Card>
          <p className="text-xs text-[var(--text-muted)]">Current Preparation Streak</p>
          <p className="text-2xl font-bold text-[#F4B45F] mt-1 flex items-center gap-2">
            <Flame size={22} /> {data?.streak_days || 0} day(s)
          </p>
        </Card>

        <Card>
          <form onSubmit={handleSaveTarget} className="flex items-end gap-2">
            <Input
              label="Weekly Target (hrs)"
              type="number"
              min="1"
              max="80"
              value={targetHoursInput}
              onChange={(e) => setTargetHoursInput(e.target.value)}
            />
            <Button type="submit" size="sm" variant="secondary">Save</Button>
          </form>
        </Card>
      </div>

      {/* Interactive Weekly Calendar Strip */}
      <Card
        title="Weekly Schedule"
        action={
          <input
            type="date"
            aria-label="Jump to date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg px-3 py-1.5 text-xs border border-[var(--border-primary)] bg-[var(--surface-input)]"
          />
        }
      >
        <div className="grid grid-cols-7 gap-2 mb-5">
          {weekDays.map((day) => {
            const count = tasks.filter((t) => String(t.planned_date).slice(0, 10) === day).length;
            const active = day === selectedDate;
            const dObj = new Date(day + 'T00:00:00');
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDate(day)}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  active
                    ? 'border-[#6658E8] bg-[#6658E8] text-white'
                    : 'border-[var(--border-primary)] bg-[var(--surface-subtle)] hover:border-[#6658E8]/40'
                }`}
              >
                <p className="text-[11px] opacity-80">{dObj.toLocaleDateString('en-US', { weekday: 'short' })}</p>
                <p className="text-sm font-bold">{dObj.getDate()}</p>
                {count > 0 && <p className="text-[10px] mt-0.5">{count} task(s)</p>}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {dayTasks.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-4 flex items-center gap-2">
              <CalendarDays size={16} /> No study tasks scheduled for {selectedDate}.
            </p>
          ) : (
            dayTasks.map((task) => (
              <div
                key={task.id}
                className="p-3.5 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">{task.title}</span>
                    <Badge variant={STATUS_BADGE[task.status] || 'neutral'} size="sm">{task.status}</Badge>
                    <Badge variant="neutral" size="sm">{task.subject} • {task.duration_minutes}m</Badge>
                  </div>
                  {task.notes && <p className="text-xs text-[var(--text-muted)] mt-1">{task.notes}</p>}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {task.status !== 'completed' && (
                    <Button size="sm" variant="teal" icon={CheckCircle2} onClick={() => handleTaskStatus(task.id, 'completed')}>
                      Complete
                    </Button>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => handleTaskStatus(task.id, 'rescheduled')}>
                    Reschedule
                  </Button>
                  <Button size="sm" variant="ghost" aria-label="Delete task" onClick={() => handleDeleteTask(task.id)}>
                    <Trash2 size={14} className="text-[#E5484D]" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Schedule Task Modal */}
      <Modal isOpen={taskModalOpen} onClose={() => setTaskModalOpen(false)} title="Schedule Study Task">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <Input
            label="Task Title"
            required
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            placeholder="e.g. Solve 4 SQL Join queries"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Subject / Skill"
              required
              value={taskForm.subject}
              onChange={(e) => setTaskForm({ ...taskForm, subject: e.target.value })}
            />
            <Input
              label="Duration (minutes)"
              type="number"
              min="15"
              max="480"
              value={taskForm.duration_minutes}
              onChange={(e) => setTaskForm({ ...taskForm, duration_minutes: Number(e.target.value) })}
            />
          </div>
          <Input
            label="Planned Date"
            type="date"
            required
            value={taskForm.planned_date}
            onChange={(e) => setTaskForm({ ...taskForm, planned_date: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setTaskModalOpen(false)}>Cancel</Button>
            <Button type="submit">Schedule Task</Button>
          </div>
        </form>
      </Modal>

      {/* Log Session Modal */}
      <Modal isOpen={sessionModalOpen} onClose={() => setSessionModalOpen(false)} title="Log Completed Study Session">
        <form onSubmit={handleLogSession} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sess-type" className="block text-xs font-medium mb-1">Activity Type</label>
              <select
                id="sess-type"
                value={sessionForm.activity_type}
                onChange={(e) => setSessionForm({ ...sessionForm, activity_type: e.target.value })}
                className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
              >
                <option value="practice">Practice</option>
                <option value="course">Coursework</option>
                <option value="project">Project</option>
                <option value="mock_interview">Mock Interview</option>
                <option value="reading">Reading / Revision</option>
              </select>
            </div>
            <Input
              label="Duration (hours)"
              type="number"
              step="0.5"
              min="0.5"
              max="12"
              value={sessionForm.duration_hours}
              onChange={(e) => setSessionForm({ ...sessionForm, duration_hours: e.target.value })}
            />
          </div>
          <Input
            label="Date"
            type="date"
            value={sessionForm.activity_date}
            onChange={(e) => setSessionForm({ ...sessionForm, activity_date: e.target.value })}
          />
          <Input
            label="Notes"
            value={sessionForm.notes}
            onChange={(e) => setSessionForm({ ...sessionForm, notes: e.target.value })}
            placeholder="What did you practice or revise?"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSessionModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Session</Button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
};

export default StudyPlannerPage;
