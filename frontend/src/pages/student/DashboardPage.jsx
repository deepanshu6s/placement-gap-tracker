import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Target,
  ClipboardCheck,
  Map,
  Flame,
  FolderGit2,
  Briefcase,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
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
import { ErrorState } from '../../components/ui/ErrorState';
import { studentService } from '../../services/studentService';
import { dashboardService } from '../../services/dashboardService';
import { roadmapService } from '../../services/roadmapService';
import { plannerService } from '../../services/plannerService';
import { assessmentService } from '../../services/assessmentService';

export const DashboardPage = () => {
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [profile, readiness, gaps, recommendations, roadmap, planner, quizHistory] = await Promise.all([
        studentService.getProfile(),
        dashboardService.getReadiness(),
        dashboardService.getSkillGaps(),
        dashboardService.getRecommendations(),
        roadmapService.getRoadmap(),
        plannerService.getOverview(),
        assessmentService.getHistory(),
      ]);
      setState({
        profile,
        readiness,
        gaps: Array.isArray(gaps) ? gaps : [],
        recommendations: Array.isArray(recommendations) ? recommendations : [],
        roadmap,
        planner,
        quizHistory: Array.isArray(quizHistory) ? quizHistory : [],
      });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <PageWrapper title="Student Overview">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  if (error || !state) {
    return (
      <PageWrapper title="Student Overview">
        <ErrorState message={error || 'Unable to load dashboard.'} onRetry={loadDashboard} />
      </PageWrapper>
    );
  }

  const { profile, readiness, gaps, recommendations, roadmap, planner, quizHistory } = state;
  const confirmedGaps = gaps.filter((g) => g.skill_state === 'confirmed_gap');
  const needsEvidence = gaps.filter((g) => g.skill_state === 'needs_more_evidence');
  const metSkills = gaps.filter((g) => g.skill_state === 'requirement_met');
  const topGap = gaps[0] || null;
  const completedQuizzes = quizHistory.filter((q) => q.skill_score !== null && q.skill_score !== undefined);
  const avgAccuracy =
    completedQuizzes.length > 0
      ? Math.round(completedQuizzes.reduce((acc, q) => acc + Number(q.skill_score), 0) / completedQuizzes.length)
      : null;

  const skillChartData = gaps.slice(0, 6).map((g) => ({
    name: g.skill_name.length > 14 ? `${g.skill_name.slice(0, 14)}…` : g.skill_name,
    current: g.is_assessed ? Number(g.current_score) : 0,
    target: Number(g.required_level),
  }));

  return (
    <PageWrapper
      title={`Welcome back, ${profile?.full_name || 'Student'}`}
      subtitle={
        profile?.target_role_name
          ? `Preparing for ${profile.target_role_name} • ${profile.branch} (${profile.batch_year})`
          : 'Complete onboarding to select your target career role.'
      }
      action={
        <div className="flex items-center gap-2">
          <Link to="/student/roles">
            <Button variant="secondary" size="sm" icon={Briefcase}>
              Switch Role
            </Button>
          </Link>
          <Link to="/student/assessments">
            <Button size="sm" icon={ClipboardCheck}>
              Take Quiz
            </Button>
          </Link>
        </div>
      }
    >
      {/* Above-the-fold KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs font-medium text-[var(--text-muted)]">Role Readiness</p>
          <p className="text-3xl font-bold text-[#6658E8] mt-1">
            {readiness?.score !== null && readiness?.score !== undefined ? `${readiness.score}%` : 'Unassessed'}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {readiness?.assessedSkillsCount || 0} of {readiness?.totalSkillsCount || gaps.length} skills verified
          </p>
        </Card>

        <Card>
          <p className="text-xs font-medium text-[var(--text-muted)]">Skill Gap Status</p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge variant="coral">{confirmedGaps.length} Confirmed</Badge>
            <Badge variant="amber">{needsEvidence.length} Need Proof</Badge>
            <Badge variant="teal">{metSkills.length} Met</Badge>
          </div>
        </Card>

        <Card>
          <p className="text-xs font-medium text-[var(--text-muted)]">Quiz Accuracy</p>
          <p className="text-3xl font-bold text-[#12B891] mt-1">
            {avgAccuracy !== null ? `${avgAccuracy}%` : '—'}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">{completedQuizzes.length} attempt(s) completed</p>
        </Card>

        <Card>
          <p className="text-xs font-medium text-[var(--text-muted)]">Weekly Study Target</p>
          <p className="text-3xl font-bold text-[#F4B45F] mt-1 flex items-center gap-2">
            <Flame size={22} /> {planner?.weekly_hours_logged || 0}h / {planner?.weekly_hours_target || 12}h
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">{planner?.streak_days || 0} day streak</p>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card
          className="lg:col-span-7"
          title="Skill Coverage vs Target Benchmark"
          subtitle="Verified diagnostic scores compared against role requirements"
          action={
            <Link to="/student/skill-gaps">
              <Button variant="ghost" size="sm" icon={ArrowRight}>Full Matrix</Button>
            </Link>
          }
        >
          {skillChartData.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-10 text-center">
              Select a target role to see your skill benchmarks.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillChartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <Tooltip />
                  <Bar dataKey="current" name="Verified Score (%)" fill="#6658E8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="target" name="Target (%)" fill="#12B891" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <div className="lg:col-span-5 space-y-6">
          <Card
            title="Next Recommended Focus"
            badge={<Badge variant="indigo">Priority</Badge>}
          >
            {topGap ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-base">{topGap.skill_name}</span>
                  <Badge
                    variant={
                      topGap.skill_state === 'confirmed_gap'
                        ? 'coral'
                        : topGap.skill_state === 'requirement_met'
                        ? 'teal'
                        : 'amber'
                    }
                  >
                    {topGap.skill_state === 'confirmed_gap' ? (
                      <><AlertTriangle size={12} className="mr-1" /> Confirmed Gap</>
                    ) : topGap.skill_state === 'requirement_met' ? (
                      <><CheckCircle2 size={12} className="mr-1" /> Met</>
                    ) : (
                      <><HelpCircle size={12} className="mr-1" /> Needs Evidence</>
                    )}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--text-muted)]">{topGap.priority_reason}</p>
                <div className="flex gap-2 pt-1">
                  <Link to={`/student/skills/${topGap.skill_id}`}>
                    <Button size="sm" icon={Map}>Open Skill Workspace</Button>
                  </Link>
                  <Link to={`/student/assessments/${topGap.skill_id}`}>
                    <Button variant="outline" size="sm">Verify Quiz</Button>
                  </Link>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">Select a target role to generate recommendations.</p>
            )}
          </Card>

          <Card title="Roadmap & Portfolio Snapshot">
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)] flex items-center gap-2"><Target size={15} /> Roadmap Tasks Completed</span>
                <span className="font-semibold">{roadmap?.metrics?.tasks_completed || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)] flex items-center gap-2"><FolderGit2 size={15} /> Evidence Items</span>
                <span className="font-semibold">{roadmap?.metrics?.evidence_total || 0}</span>
              </div>
              <div className="pt-2 flex gap-2">
                <Link to="/student/roadmap"><Button variant="secondary" size="sm">Roadmap</Button></Link>
                <Link to="/student/coach"><Button variant="secondary" size="sm">Career Coach</Button></Link>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card title="Actionable Recommendations" badge={<Badge variant="neutral">{recommendations.length}</Badge>}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recommendations.slice(0, 4).map((rec, idx) => (
              <div key={rec.id || idx} className="p-3.5 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-subtle)]">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant={rec.priority === 'high' ? 'coral' : 'amber'} size="sm">{rec.priority}</Badge>
                  {rec.skill_name && <span className="text-xs font-semibold">{rec.skill_name}</span>}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{rec.message}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </PageWrapper>
  );
};

export default DashboardPage;
