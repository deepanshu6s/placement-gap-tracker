import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  Clock,
  BookOpen,
  RotateCcw,
  Target,
  History,
  Play,
} from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { assessmentService } from '../../services/assessmentService';

const MODES = [
  {
    id: 'diagnostic',
    label: 'Diagnostic Assessment',
    desc: 'Updates your verified skill score, gap state, and role readiness.',
    icon: Target,
  },
  {
    id: 'timed',
    label: 'Timed Assessment',
    desc: 'Exam-style countdown with automatic submission on expiry.',
    icon: Clock,
  },
  {
    id: 'practice',
    label: 'Practice Mode',
    desc: 'Untimed with instant answer verification and explanations.',
    icon: BookOpen,
  },
  {
    id: 'weak_topic',
    label: 'Weak Topic Practice',
    desc: 'Drills questions you previously answered incorrectly.',
    icon: RotateCcw,
  },
];

export const QuizCenterPage = () => {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedMode, setSelectedMode] = useState('diagnostic');
  const [difficulty, setDifficulty] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [t, h] = await Promise.all([
        assessmentService.getTopics(),
        assessmentService.getHistory(),
      ]);
      setTopics(Array.isArray(t) ? t : []);
      setHistory(Array.isArray(h) ? h : []);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load Quiz & Assessment Center.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredTopics = topics.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.category || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <PageWrapper title="Quiz & Assessment Center">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      title="Quiz & Assessment Center"
      subtitle="Verify your technical knowledge across Practice, Timed, Diagnostic, and Weak-Topic modes."
    >
      {error && <ErrorState message={error} onRetry={loadData} />}

      {/* Mode Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = selectedMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMode(m.id)}
              className={`text-left p-4 rounded-xl border transition-all ${
                active
                  ? 'border-[#6658E8] bg-[#6658E8]/8 ring-1 ring-[#6658E8]/30'
                  : 'border-[var(--border-primary)] bg-[var(--surface-card)] hover:border-[#6658E8]/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon size={18} className={active ? 'text-[#6658E8]' : 'text-[var(--text-muted)]'} />
                {active && <Badge variant="indigo" size="sm">Active Mode</Badge>}
              </div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">{m.label}</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">{m.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter topics (e.g., SQL, React, DSA, Python)..."
            aria-label="Filter assessment topics"
            className="w-full sm:w-80 rounded-lg px-3.5 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
          />
          <div className="flex items-center gap-2">
            <label htmlFor="quiz-diff-filter" className="text-xs font-medium text-[var(--text-muted)]">
              Difficulty:
            </label>
            <select
              id="quiz-diff-filter"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="rounded-lg px-3 py-2 text-xs sm:text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
            >
              <option value="all">Mixed / All</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Topics Grid */}
      {filteredTopics.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No assessment topics available"
          description="Run the database seed to populate technical skills and questions."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTopics.map((topic) => (
            <Card key={topic.id} hover className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="neutral" size="sm">{topic.category}</Badge>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {topic.question_count} Qs
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{topic.name}</h3>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{topic.description}</p>
              </div>

              <div className="pt-3 border-t border-[var(--border-primary)] flex items-center justify-between gap-2">
                <div className="text-xs">
                  <span className="text-[var(--text-muted)]">Best: </span>
                  <span className="font-bold text-[#6658E8]">
                    {topic.best_score !== null && topic.best_score !== undefined ? `${topic.best_score}%` : '—'}
                  </span>
                </div>
                <Button
                  size="sm"
                  icon={Play}
                  onClick={() =>
                    navigate(`/student/assessments/${topic.id}?mode=${selectedMode}&difficulty=${difficulty}`)
                  }
                >
                  Start {MODES.find((m) => m.id === selectedMode)?.label.split(' ')[0]}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Assessment History */}
      <Card
        title="Recent Assessment History"
        badge={<Badge variant="neutral">{history.length} attempts</Badge>}
      >
        {history.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] flex items-center gap-2">
            <History size={16} /> No completed quizzes yet. Start any topic above!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[var(--border-primary)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4">Skill / Topic</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Score</th>
                  <th className="py-2.5 px-4">Questions</th>
                  <th className="py-2.5 pl-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-primary)]">
                {history.slice(0, 10).map((att) => (
                  <tr key={att.id}>
                    <td className="py-2.5 pr-4 font-medium">{att.skill_name}</td>
                    <td className="py-2.5 px-4">
                      <Badge
                        variant={att.status === 'completed' ? 'teal' : att.status === 'timed_out' ? 'coral' : 'amber'}
                        size="sm"
                      >
                        {att.status}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-4 font-semibold">
                      {att.skill_score !== null && att.skill_score !== undefined ? `${att.skill_score}%` : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-[var(--text-muted)]">{att.questions_served}</td>
                    <td className="py-2.5 pl-4 text-xs text-[var(--text-muted)]">
                      {new Date(att.started_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </PageWrapper>
  );
};

export default QuizCenterPage;
