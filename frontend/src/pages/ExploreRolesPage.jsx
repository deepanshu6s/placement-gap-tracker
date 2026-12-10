import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Search, ArrowRight, Layers, Code2 } from 'lucide-react';
import { PublicHeader } from '../components/layout/PublicHeader';
import { PublicFooter } from '../components/layout/PublicFooter';
import { roleService } from '../services/studentService';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { ErrorState } from '../components/ui/ErrorState';

export const ExploreRolesPage = () => {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRoles = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await roleService.getRoles();
      setRoles(data || []);
      if (data?.length > 0) {
        const detail = await roleService.getRoleDetails(data[0].id);
        setSelectedRole(detail);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load career roles catalogue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const handleSelectRole = async (roleId) => {
    try {
      const detail = await roleService.getRoleDetails(roleId);
      setSelectedRole(detail);
    } catch {
      // ignore transient error
    }
  };

  const filtered = roles.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    (r.description || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FC] text-[#172033]">
      <PublicHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="indigo">Career Roles Explorer</Badge>
            <h1 className="text-3xl font-bold tracking-tight mt-2">Explore Technical Career Roles</h1>
            <p className="text-sm text-[#667085] mt-1">
              Inspect required technical skills, CS fundamentals, project expectations, and interview topics.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles..."
              aria-label="Search career roles"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E5E9F2] bg-white focus:outline-none focus:border-[#6658E8]"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadRoles} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-3">
              {filtered.map((role) => {
                const active = selectedRole?.id === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleSelectRole(role.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      active
                        ? 'border-[#6658E8] bg-white shadow-card ring-1 ring-[#6658E8]/20'
                        : 'border-[#E5E9F2] bg-white hover:border-[#6658E8]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#172033] flex items-center gap-2">
                        <Briefcase size={16} className="text-[#6658E8]" />
                        {role.name}
                      </span>
                      {active && <Badge variant="indigo" size="sm">Selected</Badge>}
                    </div>
                    <p className="text-xs text-[#667085] mt-1.5 line-clamp-2">{role.description}</p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              {selectedRole && (
                <div className="rounded-xl border border-[#E5E9F2] bg-white p-6 shadow-card space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E5E9F2] pb-4">
                    <div>
                      <h2 className="text-xl font-bold text-[#172033]">{selectedRole.name}</h2>
                      <p className="text-sm text-[#475467] mt-1">{selectedRole.description}</p>
                    </div>
                    <Link to="/register">
                      <Button size="sm" icon={ArrowRight}>Prepare for Role</Button>
                    </Link>
                  </div>

                  {selectedRole.metadata?.responsibilities?.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667085] mb-2">
                        Core Responsibilities
                      </h3>
                      <ul className="list-disc pl-5 space-y-1 text-sm text-[#475467]">
                        {selectedRole.metadata.responsibilities.map((r) => <li key={r}>{r}</li>)}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667085] mb-3 flex items-center gap-1.5">
                      <Layers size={14} /> Required Skills Map ({selectedRole.requirements?.length || 0})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(selectedRole.requirements || []).map((req) => (
                        <div key={req.skill_id} className="p-3 rounded-lg border border-[#E5E9F2] bg-[#F5F7FC] flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium text-[#172033]">{req.skill_name}</p>
                            <p className="text-[11px] text-[#667085] uppercase">{req.skill_category}</p>
                          </div>
                          <Badge variant="indigo" size="sm">Target {req.required_level}%</Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedRole.metadata?.interview_topics?.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667085] mb-2 flex items-center gap-1.5">
                        <Code2 size={14} /> Interview &amp; Assessment Focus
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedRole.metadata.interview_topics.map((topic) => (
                          <Badge key={topic} variant="neutral" size="sm">{topic}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
};

export default ExploreRolesPage;
