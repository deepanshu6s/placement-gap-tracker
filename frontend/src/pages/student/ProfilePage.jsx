import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Save, UploadCloud } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { studentService } from '../../services/studentService';
import { resumeService } from '../../services/resumeService';
import { useUiStore } from '../../store/uiStore';

export const ProfilePage = () => {
  const addToast = useUiStore((s) => s.addToast);
  const [form, setForm] = useState({
    full_name: '',
    branch: 'CS',
    batch_year: new Date().getFullYear() + 1,
    roll_number: '',
    cgpa: '',
    linkedin_url: '',
    github_url: '',
  });
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [p, r] = await Promise.all([
        studentService.getProfile(),
        resumeService.getMyResume().catch(() => null),
      ]);
      if (p) {
        setForm({
          full_name: p.full_name || '',
          branch: p.branch || 'CS',
          batch_year: p.batch_year || new Date().getFullYear() + 1,
          roll_number: p.roll_number || '',
          cgpa: p.cgpa ?? '',
          linkedin_url: p.linkedin_url || '',
          github_url: p.github_url || '',
        });
      }
      setResume(r);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await studentService.updateProfile({
        full_name: form.full_name.trim(),
        branch: form.branch,
        batch_year: Number(form.batch_year),
        roll_number: form.roll_number.trim() || null,
        cgpa: form.cgpa !== '' ? Number(form.cgpa) : null,
        linkedin_url: form.linkedin_url.trim() || null,
        github_url: form.github_url.trim() || null,
      });
      addToast({ type: 'success', title: 'Profile saved' });
    } catch (err) {
      addToast({ type: 'error', title: err.response?.data?.error?.message || 'Could not update profile' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageWrapper title="My Profile">
        <PageSkeleton />
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="My Profile">
        <ErrorState message={error} onRetry={load} />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      title="My Profile"
      subtitle="Manage your academic details, portfolio links, and uploaded resume."
      action={
        <Link to="/student/profile-setup">
          <Button variant="secondary" size="sm" icon={UploadCloud}>Update Resume</Button>
        </Link>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" title="Academic & Contact Details">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
              <Input
                label="Roll Number"
                value={form.roll_number}
                onChange={(e) => setForm({ ...form, roll_number: e.target.value })}
              />
              <div>
                <label htmlFor="prof-branch" className="block text-xs font-medium mb-1.5">Branch</label>
                <select
                  id="prof-branch"
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                  className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
                >
                  {['CS', 'IT', 'ECE', 'EE', 'MECH', 'OTHER'].map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <Input
                label="Graduation Year"
                type="number"
                value={form.batch_year}
                onChange={(e) => setForm({ ...form, batch_year: e.target.value })}
              />
              <Input
                label="CGPA"
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={form.cgpa}
                onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
              />
            </div>
            <Input
              label="GitHub URL"
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
            />
            <Input
              label="LinkedIn URL"
              value={form.linkedin_url}
              onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
            />
            <div className="flex justify-end">
              <Button type="submit" loading={saving} icon={Save}>Save Changes</Button>
            </div>
          </form>
        </Card>

        <Card title="Stored Resume">
          {resume ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 font-semibold">
                <FileText size={16} className="text-[#6658E8]" />
                <span className="truncate">{resume.original_filename}</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Status: {resume.extraction_status}
              </p>
              <Link to="/student/profile-setup">
                <Button variant="outline" size="sm" className="mt-2">Review / Replace</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-[var(--text-muted)]">No resume uploaded yet.</p>
              <Link to="/student/profile-setup">
                <Button size="sm" icon={UploadCloud}>Upload Resume</Button>
              </Link>
            </div>
          )}
        </Card>
      </div>
    </PageWrapper>
  );
};

export default ProfilePage;
