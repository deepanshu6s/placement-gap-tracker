import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  ClipboardCheck,
  Target,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { dashboardService } from '../../services/dashboardService';
import { useUiStore } from '../../store/uiStore';

const STATE_META = {
  confirmed_gap: {
    label: 'Confirmed Gap',
    badge: 'coral',
    icon: AlertTriangle,
    desc: 'Diagnostic assessment shows a shortfall against the role target.',
  },
  needs_more_evidence: {
    label: 'Needs More Evidence',
    badge: 'amber',
    icon: HelpCircle,
    desc: 'Not yet verified by a diagnostic quiz or sufficient practical proof.',
  },
  requirement_met: {
    label: 'Requirement Met',
    badge: 'teal',
    icon: CheckCircle2,
    desc: 'Verified proficiency meets or exceeds the target role requirement.',
  },
};

export const SkillGapsPage = () => {
  const addToast = useUiStore((s) => s.addToast);
  const [gaps, setGaps] = useState([]);
  const [readiness, setReadiness] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [recomputing, setRecomputing] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [g, r] = await Promise.all([
        dashboardService.getSkillGaps(),
        dashboardService.getReadiness(),
      ]);
      setGaps(Array.isArray(g) ? g : []);
      setReadiness(r);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load skill-gap analysis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRecompute = async () => {
    setRecomputing(true);
    try {
      await dashboardService.recomputeGaps();
      await loadData();
      addToast({ type: 'success', title: 'Skill gaps recomputed' });
    } catch {
      addToast({ type: 'error', title: 'Recompute failed' });
    } finally {
      setRecomputing(false);
    }
  };

  const counts = useMemo(() => {
    return {
      confirmed_gap: gaps.filter((g) => g.skill_state === 'confirmed_gap').length,
      needs_more_evidence: gaps.filter((g) => g.skill_state === 'needs_more_evidence').length,
      requirement_met: gaps.filter((g) => g.skill_state === 'requirement_met').length,
    };
  }, [gaps]);

  const categoryChartData = useMemo(() => {
    const map = new Map();
    for (const g of gaps) {
      const cat = (g.skill_category || 'general').toUpperCase();
      if (!map.has(cat)) map.set(cat, { category: cat, targetSum: 0, scoreSum: 0, count: 0 });
      const entry = map.get(cat);
      entry.targetSum += Number(g.required_level) || 0;
      entry.scoreSum += g.is_assessed ? Number(g.current_score) || 0 : 0;
      entry.count += 1;
    }
    return Array.from(map.values()).map((c) => ({
      category: c.category,
      target: Math.round(c.targetSum / c.count),
      current: Math.round(c.scoreSum / c.count),
    }));
  }, [gaps]);

  const filteredGaps = filter === 'all' ? gaps : gaps.filter((g) => g.skill_state === filter);

  if (loading) {
    return (
      <PageWrapper title="Skill Gap Analysis">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      title="Skill Gap Analysis"
      subtitle="Transparent 3-state evaluation separating confirmed gaps from unverified skills and met requirements."
      action={
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={RefreshCw} loading={recomputing} onClick={handleRecompute}>
            Recompute
          </Button>
          <Link to="/student/skill-baseline">
            <Button size="sm">Update Self-Baseline</Button>
          </Link>
        </div>
      }
    >
      {error && <ErrorState message={error} onRetry={loadData} />}

      {gaps.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No target role skills to analyze yet"
          description="Select a primary career role in My Career & Roles to generate your skill-gap matrix."
          action={
            <Link to="/student/roles">
              <Button icon={ArrowRight}>Select Target Role</Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* 3-State Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <p className="text-xs text-[var(--text-muted)]">Role Readiness</p>
              <p className="text-2xl font-bold text-[#6658E8] mt-1">
                {readiness?.score !== null && readiness?.score !== undefined ? `${readiness.score}%` : 'Unassessed'}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {readiness?.assessedSkillsCount || 0}/{readiness?.totalSkillsCount || gaps.length} skills verified
              </p>
            </Card>
            <Card>
              <p className="text-xs text-[var(--text-muted)]">Confirmed Gaps</p>
              <p className="text-2xl font-bold text-[#E5484D] mt-1">{counts.confirmed_gap}</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">Verified below target</p>
            </Card>
            <Card>
              <p className="text-xs text-[var(--text-muted)]">Needs More Evidence</p>
              <p className="text-2xl font-bold text-[#D9923B] mt-1">{counts.needs_more_evidence}</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">Take quiz or add proof</p>
            </Card>
            <Card>
              <p className="text-xs text-[var(--text-muted)]">Requirement Met</p>
              <p className="text-2xl font-bold text-[#12B891] mt-1">{counts.requirement_met}</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">Meets role benchmark</p>
            </Card>
          </div>

          {/* Category Progress Visualization */}
          <Card title="Category-Wise Coverage" subtitle="Average verified diagnostic score vs target role benchmark by category">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                  <XAxis dataKey="category" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                  <Tooltip />
                  <Bar dataKey="current" name="Verified Score (%)" fill="#6658E8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="target" name="Target (%)" fill="#12B891" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: `All Skills (${gaps.length})` },
              { key: 'confirmed_gap', label: `Confirmed Gaps (${counts.confirmed_gap})` },
              { key: 'needs_more_evidence', label: `Needs Evidence (${counts.needs_more_evidence})` },
              { key: 'requirement_met', label: `Requirement Met (${counts.requirement_met})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  filter === tab.key
                    ? 'bg-[#6658E8] text-white border-[#6658E8]'
                    : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-primary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Skill Gap Matrix List */}
          <div className="space-y-3">
            {filteredGaps.map((g) => {
              const meta = STATE_META[g.skill_state] || STATE_META.needs_more_evidence;
              const StateIcon = meta.icon;
              return (
                <Card key={g.skill_id} hover className="p-4 sm:p-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <Link
                          to={`/student/skills/${g.skill_id}`}
                          className="text-base font-semibold text-[var(--text-primary)] hover:text-[#6658E8]"
                        >
                          {g.skill_name}
                        </Link>
                        <Badge variant={meta.badge} size="sm">
                          <StateIcon size={12} className="mr-1" />
                          {meta.label}
                        </Badge>
                        {g.priority_tier && g.skill_state !== 'requirement_met' && (
                          <Badge variant="neutral" size="sm">Priority: {g.priority_tier}</Badge>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-muted)]">
                        {g.priority_reason || meta.desc}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
                      <div className="text-right">
                        <p className="text-xs text-[var(--text-muted)]">Verified / Target</p>
                        <p className="text-sm font-bold">
                          {g.is_assessed ? `${g.current_score}%` : '—'} / {g.required_level}%
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link to={`/student/assessments/${g.skill_id}`}>
                          <Button variant="outline" size="sm" icon={ClipboardCheck}>
                            {g.is_assessed ? 'Retake Quiz' : 'Verify Quiz'}
                          </Button>
                        </Link>
                        <Link to={`/student/skills/${g.skill_id}`}>
                          <Button size="sm" icon={ArrowRight}>Workspace</Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </PageWrapper>
  );
};

export default SkillGapsPage;
