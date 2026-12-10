import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { dashboardService } from '../../services/dashboardService';
import { useUiStore } from '../../store/uiStore';

export const CareerCoachPage = () => {
  const addToast = useUiStore((s) => s.addToast);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCoach = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardService.getCoachInsights();
      setData(res);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load Career Coach insights.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoach();
  }, []);

  const handleDismiss = async (id) => {
    try {
      await dashboardService.dismissRecommendation(id);
      addToast({ type: 'info', title: 'Recommendation dismissed' });
      await loadCoach();
    } catch {
      addToast({ type: 'error', title: 'Could not dismiss recommendation' });
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Career Coach">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Career Coach">
        <ErrorState message={error} onRetry={loadCoach} />
      </PageWrapper>
    );
  }

  const cards = data?.cards || [];
  const recs = data?.recommendations || [];

  return (
    <PageWrapper
      title="Career Coach"
      subtitle="Transparent, rule-based guidance derived directly from your target role, quiz scores, tasks, and portfolio evidence."
      action={<Badge variant="indigo">Rule-Based Engine</Badge>}
    >
      <div className="p-3.5 rounded-xl border border-[#6658E8]/25 bg-[#6658E8]/5 text-xs text-[var(--text-secondary)] flex items-center gap-2.5">
        <Info size={16} className="text-[#6658E8] flex-shrink-0" />
        <span>
          Insights below are computed deterministically from your stored PostgreSQL records—no external AI guessing.
        </span>
      </div>

      {cards.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Select a target career role first"
          description="Your Career Coach needs a target role to analyze gaps and recommend next steps."
          action={
            <Link to="/student/roles">
              <Button icon={ArrowRight}>Select Target Role</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cards.map((c) => (
              <Card key={c.question} hover className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6658E8]">
                    {c.question}
                  </p>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">{c.answer}</p>
                </div>
                <div className="pt-2">
                  <Link to={c.action_url}>
                    <Button variant="outline" size="sm" icon={ArrowRight}>
                      {c.action_label}
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>

          <Card
            title="Active Action Recommendations"
            badge={<Badge variant="teal">{recs.length} active</Badge>}
          >
            {recs.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#12B891]" /> No pending recommendations right now.
              </p>
            ) : (
              <div className="space-y-3">
                {recs.map((r) => (
                  <div
                    key={r.id || `${r.skill_id}-${r.recommendation_type}`}
                    className="p-4 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={r.priority === 'high' ? 'coral' : 'amber'} size="sm">
                          {r.priority}
                        </Badge>
                        {r.skill_name && <span className="text-xs font-semibold">{r.skill_name}</span>}
                      </div>
                      <p className="text-sm text-[var(--text-secondary)]">{r.message}</p>
                    </div>
                    {r.id && (
                      <Button variant="ghost" size="sm" onClick={() => handleDismiss(r.id)}>
                        Dismiss
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </PageWrapper>
  );
};

export default CareerCoachPage;
