import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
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
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { dashboardService } from '../../services/dashboardService';
import { assessmentService } from '../../services/assessmentService';
import { dsaService } from '../../services/dsaService';
import { plannerService } from '../../services/plannerService';
import { roadmapService } from '../../services/roadmapService';
import { evidenceService } from '../../services/evidenceService';

export const ProgressAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const [readiness, history, gaps, quizzes, dsa, planner, roadmap, evidence] = await Promise.all([
        dashboardService.getReadiness(),
        dashboardService.getReadinessHistory(),
        dashboardService.getSkillGaps(),
        assessmentService.getHistory(),
        dsaService.getTopics(),
        plannerService.getOverview(),
        roadmapService.getRoadmap(),
        evidenceService.getStudentEvidence(),
      ]);
      setData({
        readiness,
        history: Array.isArray(history) ? history : [],
        gaps: Array.isArray(gaps) ? gaps : [],
        quizzes: Array.isArray(quizzes) ? quizzes : [],
        dsa,
        planner,
        roadmap,
        evidence: Array.isArray(evidence) ? evidence : [],
      });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load Progress Analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <PageWrapper title="Progress Analytics">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Progress Analytics">
        <ErrorState message={error} onRetry={loadAnalytics} />
      </PageWrapper>
    );
  }

  const completedQuizzes = data.quizzes.filter((q) => q.skill_score !== null && q.skill_score !== undefined);
  const avgQuizScore =
    completedQuizzes.length > 0
      ? Math.round(completedQuizzes.reduce((acc, q) => acc + Number(q.skill_score), 0) / completedQuizzes.length)
      : null;

  const trendChart = data.history.map((h) => ({
    date: new Date(h.recorded_at || h.computed_at || h.created_at).toLocaleDateString(),
    score: Number(h.score),
  }));

  return (
    <PageWrapper
      title="Progress Analytics"
      subtitle="All metrics below are computed directly from your persisted assessments, DSA logs, study sessions, roadmap, and portfolio."
    >
      {/* Top Multi-Module Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Role Readiness</p>
          <p className="text-2xl font-bold text-[#6658E8] mt-1">
            {data.readiness?.score !== null && data.readiness?.score !== undefined ? `${data.readiness.score}%` : '—'}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Avg Quiz Accuracy</p>
          <p className="text-2xl font-bold text-[#12B891] mt-1">
            {avgQuizScore !== null ? `${avgQuizScore}%` : '—'}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">DSA Problems Solved</p>
          <p className="text-2xl font-bold mt-1">{data.dsa?.summary?.solved_count || 0}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Weekly Study Hours</p>
          <p className="text-2xl font-bold text-[#F4B45F] mt-1">{data.planner?.weekly_hours_logged || 0}h</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-muted)]">Evidence Items</p>
          <p className="text-2xl font-bold mt-1">{data.evidence.length}</p>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Readiness Score Trend" subtitle="Recorded from completed diagnostic & timed assessments">
          {trendChart.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-12 text-center">
              Complete at least one diagnostic assessment to record your readiness trend.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendChart} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="score" name="Readiness (%)" stroke="#6658E8" fill="#6658E8" fillOpacity={0.18} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card title="Study Hours by Subject" subtitle="Aggregated from your Study Planner & preparation logs">
          {(data.planner?.subject_distribution || []).length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-12 text-center">
              Log study sessions in the Study Planner to see your subject distribution.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.planner.subject_distribution} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <Tooltip />
                  <Bar dataKey="hours" name="Hours" fill="#12B891" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Roadmap & DSA Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Roadmap Execution">
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Target Role</span>
              <span className="font-semibold">{data.roadmap?.target_role?.name || 'Not selected'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Skills Meeting Benchmark</span>
              <Badge variant="teal">{data.roadmap?.metrics?.skills_meeting_target || 0}</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Tasks Completed</span>
              <span className="font-semibold">{data.roadmap?.metrics?.tasks_completed || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Tasks In Progress</span>
              <span className="font-semibold">{data.roadmap?.metrics?.tasks_in_progress || 0}</span>
            </div>
          </div>
        </Card>

        <Card title="DSA Practice Breakdown">
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Easy Solved</span>
              <Badge variant="teal">{data.dsa?.summary?.by_difficulty?.easy || 0}</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Medium Solved</span>
              <Badge variant="amber">{data.dsa?.summary?.by_difficulty?.medium || 0}</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Hard Solved</span>
              <Badge variant="coral">{data.dsa?.summary?.by_difficulty?.hard || 0}</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Flagged for Revision</span>
              <span className="font-semibold">{data.dsa?.summary?.revision_count || 0}</span>
            </div>
          </div>
        </Card>
      </div>
    </PageWrapper>
  );
};

export default ProgressAnalyticsPage;
