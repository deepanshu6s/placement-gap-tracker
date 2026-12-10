import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, GitCompare, CheckCircle2, Layers } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { ErrorState } from '../../components/ui/ErrorState';
import { roleService } from '../../services/studentService';

export const RoleComparisonPage = () => {
  const [roles, setRoles] = useState([]);
  const [roleA, setRoleA] = useState('');
  const [roleB, setRoleB] = useState('');
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const init = async () => {
      try {
        const list = await roleService.getRoles();
        setRoles(list || []);
        if (list?.length >= 2) {
          setRoleA(list[0].id);
          setRoleB(list[1].id);
        }
      } catch (err) {
        setError(err.response?.data?.error?.message || 'Unable to load roles.');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!roleA || !roleB || roleA === roleB) {
      setComparison(null);
      return;
    }
    const run = async () => {
      setComparing(true);
      setError('');
      try {
        const data = await roleService.compareRoles(roleA, roleB);
        setComparison(data);
      } catch (err) {
        setError(err.response?.data?.error?.message || 'Unable to compare selected roles.');
      } finally {
        setComparing(false);
      }
    };
    run();
  }, [roleA, roleB]);

  if (loading) {
    return (
      <PageWrapper title="Compare Career Roles">
        <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      title="Compare Career Roles"
      subtitle="Inspect shared skills, unique technical requirements, and overlap calculated directly from stored role requirements."
      action={
        <Link to="/student/roles">
          <Button variant="secondary" size="sm" icon={ArrowLeft}>Back to Roles</Button>
        </Link>
      }
    >
      {error && <ErrorState message={error} />}

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="compare-role-a" className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              First Career Role
            </label>
            <select
              id="compare-role-a"
              value={roleA}
              onChange={(e) => setRoleA(e.target.value)}
              className="w-full rounded-lg px-3.5 py-2.5 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="compare-role-b" className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              Second Career Role
            </label>
            <select
              id="compare-role-b"
              value={roleB}
              onChange={(e) => setRoleB(e.target.value)}
              className="w-full rounded-lg px-3.5 py-2.5 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {roleA === roleB && roleA && (
        <Card>
          <p className="text-sm text-[var(--text-muted)]">Select two different roles above to compare their skill requirements.</p>
        </Card>
      )}

      {comparing && (
        <div className="py-12 flex justify-center"><Spinner size="md" /></div>
      )}

      {comparison && !comparing && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Card>
              <p className="text-xs text-[var(--text-muted)]">Skill Overlap</p>
              <p className="text-2xl font-bold text-[#6658E8] mt-1">{comparison.overlap_percentage}%</p>
            </Card>
            <Card>
              <p className="text-xs text-[var(--text-muted)]">Shared Skills</p>
              <p className="text-2xl font-bold text-[#12B891] mt-1">{comparison.shared_skills.length}</p>
            </Card>
            <Card>
              <p className="text-xs text-[var(--text-muted)]">Only in {comparison.role_a.name}</p>
              <p className="text-2xl font-bold mt-1">{comparison.only_in_a.length}</p>
            </Card>
            <Card>
              <p className="text-xs text-[var(--text-muted)]">Only in {comparison.role_b.name}</p>
              <p className="text-2xl font-bold mt-1">{comparison.only_in_b.length}</p>
            </Card>
          </div>

          <Card title="Shared Skills" badge={<Badge variant="teal">{comparison.shared_skills.length} skills</Badge>}>
            {comparison.shared_skills.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No overlapping skills stored between these two roles.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[var(--border-primary)] text-xs uppercase text-[var(--text-muted)]">
                      <th className="py-2.5 pr-4">Skill</th>
                      <th className="py-2.5 px-4">{comparison.role_a.name}</th>
                      <th className="py-2.5 px-4">{comparison.role_b.name}</th>
                      <th className="py-2.5 pl-4">Difference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-primary)]">
                    {comparison.shared_skills.map((s) => (
                      <tr key={s.skill_id}>
                        <td className="py-3 pr-4 font-medium">{s.skill_name}</td>
                        <td className="py-3 px-4">{s.required_level_a}% (w:{s.weight_a})</td>
                        <td className="py-3 px-4">{s.required_level_b}% (w:{s.weight_b})</td>
                        <td className="py-3 pl-4">
                          <Badge variant={s.level_delta === 0 ? 'neutral' : 'indigo'} size="sm">
                            {s.level_delta === 0 ? 'Equal' : `${s.level_delta > 0 ? '+' : ''}${s.level_delta}%`}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card
              title={`Unique to ${comparison.role_a.name}`}
              badge={<Badge variant="indigo">{comparison.only_in_a.length}</Badge>}
            >
              <ul className="space-y-2.5">
                {comparison.only_in_a.map((s) => (
                  <li key={s.skill_id} className="p-3 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-primary)] flex items-center justify-between text-sm">
                    <span className="font-medium flex items-center gap-2"><Layers size={14} className="text-[#6658E8]" />{s.skill_name}</span>
                    <span className="text-xs text-[var(--text-muted)]">Target {s.required_level}%</span>
                  </li>
                ))}
                {comparison.only_in_a.length === 0 && (
                  <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5"><CheckCircle2 size={14} /> No unique skills</p>
                )}
              </ul>
            </Card>

            <Card
              title={`Unique to ${comparison.role_b.name}`}
              badge={<Badge variant="violet">{comparison.only_in_b.length}</Badge>}
            >
              <ul className="space-y-2.5">
                {comparison.only_in_b.map((s) => (
                  <li key={s.skill_id} className="p-3 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-primary)] flex items-center justify-between text-sm">
                    <span className="font-medium flex items-center gap-2"><GitCompare size={14} className="text-[#8875F6]" />{s.skill_name}</span>
                    <span className="text-xs text-[var(--text-muted)]">Target {s.required_level}%</span>
                  </li>
                ))}
                {comparison.only_in_b.length === 0 && (
                  <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5"><CheckCircle2 size={14} /> No unique skills</p>
                )}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </PageWrapper>
  );
};

export default RoleComparisonPage;
