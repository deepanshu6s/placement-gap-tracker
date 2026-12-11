import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Briefcase,
  SlidersHorizontal,
} from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { resumeService } from '../../services/resumeService';
import { studentService, roleService } from '../../services/studentService';
import { baselineService } from '../../services/baselineService';
import { useUiStore } from '../../store/uiStore';

const PROFICIENCY_OPTIONS = [
  { value: 'not_familiar', label: 'Not familiar' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'basic', label: 'Basic working knowledge' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export const ProfileSetupPage = () => {
  const navigate = useNavigate();
  const addToast = useUiStore((s) => s.addToast);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Resume state
  const [resumeMeta, setResumeMeta] = useState(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    degree: 'B.Tech',
    branch: 'CS',
    graduation_year: new Date().getFullYear() + 1,
    programming_languages: '',
    technical_skills: '',
    frameworks: '',
    tools: '',
  });

  // Step 2: Profile & Target Role
  const [roles, setRoles] = useState([]);
  const [existingProfile, setExistingProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    branch: 'CS',
    batch_year: new Date().getFullYear() + 1,
    roll_number: '',
    cgpa: '',
    github_url: '',
    linkedin_url: '',
    target_role_id: '',
  });

  // Step 3: Baseline Skills
  const [roleSkills, setRoleSkills] = useState([]);
  const [ratings, setRatings] = useState({});

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [rolesData, profileData, resumeData] = await Promise.all([
          roleService.getRoles().catch(() => []),
          studentService.getProfile().catch(() => null),
          resumeService.getMyResume().catch(() => null),
        ]);
        setRoles(rolesData || []);
        if (profileData) {
          setExistingProfile(profileData);
          setProfileForm((prev) => ({
            ...prev,
            full_name: profileData.full_name || prev.full_name,
            branch: profileData.branch || prev.branch,
            batch_year: profileData.batch_year || prev.batch_year,
            roll_number: profileData.roll_number || '',
            cgpa: profileData.cgpa ?? '',
            github_url: profileData.github_url || '',
            linkedin_url: profileData.linkedin_url || '',
            target_role_id: profileData.target_role_id || rolesData?.[0]?.id || '',
          }));
        } else if (rolesData?.length > 0) {
          setProfileForm((prev) => ({ ...prev, target_role_id: rolesData[0].id }));
        }

        if (resumeData) {
          setResumeMeta(resumeData);
          const ext = resumeData.extracted_data || {};
          setReviewForm({
            full_name: ext.full_name || profileData?.full_name || '',
            email: ext.email || '',
            phone: ext.phone || '',
            degree: ext.degree || 'B.Tech',
            branch: ext.branch || profileData?.branch || 'CS',
            graduation_year: ext.graduation_year || profileData?.batch_year || new Date().getFullYear() + 1,
            programming_languages: (ext.programming_languages || []).join(', '),
            technical_skills: (ext.technical_skills || []).join(', '),
            frameworks: (ext.frameworks || []).join(', '),
            tools: (ext.tools || []).join(', '),
          });
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    const allowedExt = /\.(pdf|docx|txt)$/i;
    if (!allowedExt.test(file.name)) {
      setError('Please upload a PDF, DOCX, or TXT resume file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds the 5 MB limit.');
      return;
    }

    setUploading(true);
    setUploadPct(10);
    try {
      const data = await resumeService.uploadResume(file, (evt) => {
        if (evt.total) setUploadPct(Math.round((evt.loaded / evt.total) * 100));
      });
      setResumeMeta(data);
      const ext = data.extracted_data || {};
      setReviewForm((prev) => ({
        full_name: ext.full_name || prev.full_name,
        email: ext.email || prev.email,
        phone: ext.phone || prev.phone,
        degree: ext.degree || prev.degree,
        branch: ext.branch || prev.branch,
        graduation_year: ext.graduation_year || prev.graduation_year,
        programming_languages: (ext.programming_languages || []).join(', '),
        technical_skills: (ext.technical_skills || []).join(', '),
        frameworks: (ext.frameworks || []).join(', '),
        tools: (ext.tools || []).join(', '),
      }));
      addToast({
        type: 'success',
        title: 'Resume uploaded',
        message:
          data.extraction_status === 'parsed'
            ? 'Review and edit your extracted skills below.'
            : 'Uploaded safely. Please verify or enter your details below.',
      });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Resume upload failed. Please try again.');
    } finally {
      setUploading(false);
      setUploadPct(0);
    }
  };

  const handleDeleteResume = async () => {
    try {
      await resumeService.deleteResume();
      setResumeMeta(null);
      addToast({ type: 'info', title: 'Resume removed' });
    } catch {
      setError('Unable to remove resume.');
    }
  };

  const splitCsv = (str) =>
    (str || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleStep1Continue = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await resumeService.reviewResume({
        full_name: reviewForm.full_name.trim(),
        email: reviewForm.email.trim(),
        phone: reviewForm.phone.trim(),
        degree: reviewForm.degree.trim(),
        branch: reviewForm.branch.trim(),
        graduation_year: reviewForm.graduation_year ? Number(reviewForm.graduation_year) : null,
        programming_languages: splitCsv(reviewForm.programming_languages),
        technical_skills: splitCsv(reviewForm.technical_skills),
        frameworks: splitCsv(reviewForm.frameworks),
        tools: splitCsv(reviewForm.tools),
      });

      setProfileForm((prev) => ({
        ...prev,
        full_name: prev.full_name || reviewForm.full_name.trim(),
        branch: reviewForm.branch || prev.branch,
        batch_year: Number(reviewForm.graduation_year) || prev.batch_year,
      }));
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not save resume review.');
    } finally {
      setSaving(false);
    }
  };

  const handleStep2Continue = async (e) => {
    e.preventDefault();
    if (!profileForm.full_name.trim() || !profileForm.target_role_id) {
      setError('Please enter your full name and select a target career role.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        full_name: profileForm.full_name.trim(),
        branch: profileForm.branch,
        batch_year: Number(profileForm.batch_year),
        roll_number: profileForm.roll_number.trim() || null,
        cgpa: profileForm.cgpa !== '' ? Number(profileForm.cgpa) : null,
        linkedin_url: profileForm.linkedin_url.trim() || null,
        github_url: profileForm.github_url.trim() || null,
        target_role_id: profileForm.target_role_id,
      };

      if (existingProfile) {
        await studentService.updateProfile(payload);
      } else {
        try {
          const created = await studentService.setupProfile(payload);
          setExistingProfile(created);
        } catch (setupErr) {
          if (setupErr.response?.data?.error?.message?.includes('already exists')) {
            const updated = await studentService.updateProfile(payload);
            setExistingProfile(updated);
          } else {
            throw setupErr;
          }
        }
      }

      const roleDetail = await roleService.getRoleDetails(profileForm.target_role_id);
      const reqs = roleDetail?.requirements || [];
      setRoleSkills(reqs);

      const initialRatings = {};
      reqs.forEach((r) => {
        initialRatings[r.skill_id] = 'basic';
      });
      setRatings(initialRatings);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleStep3Finish = async () => {
    setSaving(true);
    setError('');
    try {
      const ratingList = Object.entries(ratings).map(([skill_id, proficiency_level]) => ({
        skill_id,
        proficiency_level,
      }));
      if (ratingList.length > 0) {
        await baselineService.saveBaseline(profileForm.target_role_id, ratingList);
      }
      addToast({ type: 'success', title: 'Onboarding complete', message: 'Welcome to your PathPilot workspace!' });
      navigate('/student', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not save skill baseline.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Student Onboarding">
        <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      title="Resume-First Onboarding"
      subtitle="Upload your resume, confirm your target role, and rate your baseline skills to calibrate PathPilot."
    >
      {/* Step indicator */}
      <div className="grid grid-cols-3 gap-3 max-w-2xl">
        {[
          { n: 1, label: 'Resume & Skills' },
          { n: 2, label: 'Profile & Target Role' },
          { n: 3, label: 'Skill Baseline' },
        ].map((item) => (
          <div
            key={item.n}
            className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2 ${
              step === item.n
                ? 'border-[#6658E8] bg-[#6658E8]/10 text-[#6658E8]'
                : step > item.n
                ? 'border-[#12B891]/40 bg-[#12B891]/10 text-[#0E9374]'
                : 'border-[var(--border-primary)] bg-[var(--surface-card)] text-[var(--text-muted)]'
            }`}
          >
            <span className="font-mono font-bold">0{item.n}</span>
            <span className="truncate">{item.label}</span>
          </div>
        ))}
      </div>

      {error && <Alert variant="error" title="Action Required">{error}</Alert>}

      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card
            className="lg:col-span-5"
            title="Upload Resume"
            subtitle="PDF, DOCX, or TXT up to 5 MB. Stored securely for your account only."
          >
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                dragOver ? 'border-[#6658E8] bg-[#6658E8]/5' : 'border-[var(--border-primary)] bg-[var(--surface-subtle)]'
              }`}
            >
              <UploadCloud size={32} className="mx-auto text-[#6658E8] mb-3" />
              <p className="text-sm font-medium text-[var(--text-primary)]">Drag &amp; drop your resume here</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">or browse from your computer</p>
              <label className="mt-4 inline-block cursor-pointer">
                <span className="px-4 py-2 rounded-lg bg-[#6658E8] text-white text-xs font-semibold hover:bg-[#5546D6] inline-block">
                  Choose File
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="sr-only"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
              </label>
            </div>

            {uploading && (
              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-xs text-[var(--text-muted)]">
                  <span>Uploading &amp; parsing...</span>
                  <span>{uploadPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[var(--surface-hover)] overflow-hidden">
                  <div className="h-full bg-[#6658E8] transition-all" style={{ width: `${uploadPct}%` }} />
                </div>
              </div>
            )}

            {resumeMeta && (
              <div className="mt-4 p-3.5 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-subtle)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText size={18} className="text-[#6658E8] flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{resumeMeta.original_filename}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Status: {resumeMeta.extraction_status}
                    </p>
                  </div>
                </div>
                <Button variant="danger" size="sm" icon={Trash2} onClick={handleDeleteResume}>
                  Remove
                </Button>
              </div>
            )}
          </Card>

          <Card
            className="lg:col-span-7"
            title="Review Extracted Information"
            subtitle="Edit or fill in any details below. PathPilot never invents unverified qualifications."
          >
            <form onSubmit={handleStep1Continue} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={reviewForm.full_name}
                  onChange={(e) => setReviewForm({ ...reviewForm, full_name: e.target.value })}
                  placeholder="e.g. Aarav Sharma"
                />
                <Input
                  label="Email"
                  value={reviewForm.email}
                  onChange={(e) => setReviewForm({ ...reviewForm, email: e.target.value })}
                  placeholder="student@college.edu"
                />
                <Input
                  label="Degree"
                  value={reviewForm.degree}
                  onChange={(e) => setReviewForm({ ...reviewForm, degree: e.target.value })}
                />
                <Input
                  label="Branch / Major"
                  value={reviewForm.branch}
                  onChange={(e) => setReviewForm({ ...reviewForm, branch: e.target.value })}
                />
                <Input
                  label="Graduation Year"
                  type="number"
                  value={reviewForm.graduation_year || ''}
                  onChange={(e) => setReviewForm({ ...reviewForm, graduation_year: e.target.value })}
                />
                <Input
                  label="Phone (Optional)"
                  value={reviewForm.phone}
                  onChange={(e) => setReviewForm({ ...reviewForm, phone: e.target.value })}
                />
              </div>
              <Input
                label="Programming Languages (comma-separated)"
                value={reviewForm.programming_languages}
                onChange={(e) => setReviewForm({ ...reviewForm, programming_languages: e.target.value })}
                placeholder="JavaScript, Python, Java, SQL"
              />
              <Input
                label="Frameworks & Libraries"
                value={reviewForm.frameworks}
                onChange={(e) => setReviewForm({ ...reviewForm, frameworks: e.target.value })}
                placeholder="React, Node.js, Express"
              />
              <Input
                label="Developer Tools & Databases"
                value={reviewForm.tools}
                onChange={(e) => setReviewForm({ ...reviewForm, tools: e.target.value })}
                placeholder="Git, Docker, PostgreSQL"
              />
              <div className="flex justify-end pt-2">
                <Button type="submit" loading={saving} icon={ArrowRight}>
                  Continue to Target Role
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {step === 2 && (
        <Card title="Academic Profile & Target Career Role" subtitle="You can switch your target role anytime without losing preparation history.">
          <form onSubmit={handleStep2Continue} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Full Name"
                required
                value={profileForm.full_name}
                onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
              />
              <div>
                <label className="block text-xs sm:text-sm font-medium mb-1.5">Branch</label>
                <select
                  value={profileForm.branch}
                  onChange={(e) => setProfileForm({ ...profileForm, branch: e.target.value })}
                  className="w-full rounded-lg px-3 py-2 text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
                >
                  {['CS', 'IT', 'ECE', 'EE', 'MECH', 'OTHER'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <Input
                label="Graduation Year"
                type="number"
                required
                value={profileForm.batch_year}
                onChange={(e) => setProfileForm({ ...profileForm, batch_year: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="CGPA (Optional)"
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={profileForm.cgpa}
                onChange={(e) => setProfileForm({ ...profileForm, cgpa: e.target.value })}
              />
              <Input
                label="GitHub URL (Optional)"
                value={profileForm.github_url}
                onChange={(e) => setProfileForm({ ...profileForm, github_url: e.target.value })}
                placeholder="https://github.com/username"
              />
              <Input
                label="LinkedIn URL (Optional)"
                value={profileForm.linkedin_url}
                onChange={(e) => setProfileForm({ ...profileForm, linkedin_url: e.target.value })}
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div>
              <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Briefcase size={16} className="text-[#6658E8]" /> Select Primary Target Role
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {roles.map((role) => {
                  const selected = profileForm.target_role_id === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setProfileForm({ ...profileForm, target_role_id: role.id })}
                      className={`text-left p-4 rounded-xl border transition-all ${
                        selected
                          ? 'border-[#6658E8] bg-[#6658E8]/8 ring-1 ring-[#6658E8]/30'
                          : 'border-[var(--border-primary)] bg-[var(--surface-subtle)] hover:border-[#6658E8]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{role.name}</span>
                        {selected && <CheckCircle2 size={16} className="text-[#6658E8]" />}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">{role.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="secondary" icon={ArrowLeft} onClick={() => setStep(1)}>
                Back
              </Button>
              <Button type="submit" loading={saving} icon={ArrowRight}>
                Continue to Skill Baseline
              </Button>
            </div>
          </form>
        </Card>
      )}

      {step === 3 && (
        <Card
          title="Initial Skill Baseline"
          subtitle="Self-reported ratings help PathPilot organize your roadmap without confusing self-ratings with verified diagnostic scores."
          badge={<Badge variant="indigo">5-Level Scale</Badge>}
        >
          <div className="space-y-3">
            {roleSkills.map((skill) => (
              <div
                key={skill.skill_id}
                className="p-4 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-subtle)] flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold flex items-center gap-2">
                    <SlidersHorizontal size={14} className="text-[#6658E8]" />
                    {skill.skill_name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Role Target: {skill.required_level}% &bull; Category: {skill.skill_category}
                  </p>
                </div>
                <select
                  aria-label={`Proficiency for ${skill.skill_name}`}
                  value={ratings[skill.skill_id] || 'basic'}
                  onChange={(e) => setRatings({ ...ratings, [skill.skill_id]: e.target.value })}
                  className="rounded-lg px-3 py-2 text-xs sm:text-sm border border-[var(--border-primary)] bg-[var(--surface-input)]"
                >
                  {PROFICIENCY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-6">
            <Button variant="secondary" icon={ArrowLeft} onClick={() => setStep(2)}>
              Back
            </Button>
            <Button loading={saving} icon={CheckCircle2} onClick={handleStep3Finish}>
              Complete Setup &amp; Open Dashboard
            </Button>
          </div>
        </Card>
      )}
    </PageWrapper>
  );
};

export default ProfileSetupPage;
