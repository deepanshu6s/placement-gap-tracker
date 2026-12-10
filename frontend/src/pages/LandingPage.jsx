import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  FileText,
  Target,
  ClipboardCheck,
  Map,
  FolderGit2,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ChevronDown,
  Code2,
  MessageSquareCode,
} from 'lucide-react';
import { PublicHeader } from '../components/layout/PublicHeader';
import { PublicFooter } from '../components/layout/PublicFooter';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

const JOURNEY_STEPS = [
  { step: '01', title: 'Upload Resume', desc: 'Parse skills, education, and projects into an editable profile.', icon: FileText },
  { step: '02', title: 'Pick Target Role', desc: 'Choose from 11+ technical roles with transparent skill maps.', icon: Compass },
  { step: '03', title: 'Diagnostic Quiz', desc: 'Verify real ability across timed, practice, and weak-topic modes.', icon: ClipboardCheck },
  { step: '04', title: 'Pinpoint Gaps', desc: 'Separate Confirmed Gaps from Needs More Evidence and Met skills.', icon: Target },
  { step: '05', title: 'Follow Roadmap', desc: 'Work through dependency-aware tasks, projects, and study plans.', icon: Map },
  { step: '06', title: 'Build Evidence', desc: 'Link GitHub repos, demos, and certifications to prove readiness.', icon: FolderGit2 },
];

const ROLE_HIGHLIGHTS = [
  { name: 'Software Engineer', focus: 'DSA, OOP, DBMS, OS, System Design', tag: 'Core CS' },
  { name: 'Full Stack Developer', focus: 'React, Node.js, REST APIs, PostgreSQL, Git', tag: 'Web' },
  { name: 'Backend Developer', focus: 'Node.js / Java, SQL, Caching, Auth, Testing', tag: 'API & Data' },
  { name: 'Cloud / AWS Engineer', focus: 'Linux, Networking, IAM, EC2/S3, Docker', tag: 'Cloud' },
  { name: 'Data Analyst', focus: 'SQL, Python, Statistics, Data Modeling', tag: 'Analytics' },
  { name: 'QA Automation Engineer', focus: 'Testing, JavaScript/Python, APIs, CI/CD', tag: 'Quality' },
];

const FAQS = [
  {
    q: 'How does PathPilot avoid treating every missing keyword as a skill gap?',
    a: 'PathPilot separates skills into three states: Confirmed Gap (diagnostic or practical evidence shows a shortfall), Needs More Evidence (unassessed or insufficient data), and Requirement Met.',
  },
  {
    q: 'Can I change my target career role later without losing progress?',
    a: 'Yes. Your diagnostic scores, study logs, DSA progress, and evidence portfolio stay intact when you switch roles—only role-specific gap priorities and roadmap weights recalibrate.',
  },
  {
    q: 'Does PathPilot require paid AI APIs or fabricate readiness scores?',
    a: 'No. Every readiness percentage, gap priority, and recommendation is computed deterministically from your stored quiz attempts, baselines, tasks, and evidence.',
  },
  {
    q: 'Is DSA Practice separate from my role readiness score?',
    a: 'Yes. The DSA Practice Studio tracks your topic checklists, solved problems, complexity notes, and revision reminders independently so you can drill algorithms without distorting role-specific metrics.',
  },
];

export const LandingPage = () => {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FC] text-[#172033]">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-[#101828] text-white relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6658E8]/20 border border-[#8875F6]/30 text-xs font-semibold text-[#C7C0FF]">
                <span>Student Placement Readiness Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
                Know your gaps.{' '}
                <span className="text-[#8875F6]">Build your path.</span>{' '}
                Get placement-ready.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Upload your resume, benchmark yourself against real engineering roles, verify your skills
                with timed diagnostics, and follow a personalized roadmap backed by practical evidence.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/register">
                  <Button size="lg" icon={ArrowRight}>
                    Start Free Preparation
                  </Button>
                </Link>
                <Link to="/explore-roles">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-slate-600 text-white hover:bg-slate-800 hover:border-slate-500"
                  >
                    Explore Career Roles
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800 text-xs sm:text-sm text-slate-300">
                <div>
                  <p className="font-bold text-white text-lg">11+</p>
                  <p className="text-slate-400">Career Role Maps</p>
                </div>
                <div>
                  <p className="font-bold text-white text-lg">3-State</p>
                  <p className="text-slate-400">Gap Diagnostics</p>
                </div>
                <div>
                  <p className="font-bold text-white text-lg">100%</p>
                  <p className="text-slate-400">Student-First</p>
                </div>
              </div>
            </div>

            {/* Built-in SVG / CSS Product Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-700/80 bg-[#172033] p-5 shadow-elevated space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700/70 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E5484D]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F4B45F]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#12B891]" />
                    <span className="ml-2 text-xs font-mono text-slate-400">pathpilot.app/student</span>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#12B891]/20 text-[#12B891]">
                    Target: Backend Developer
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#101828] p-3.5 border border-slate-800">
                    <p className="text-[11px] text-slate-400">Role Coverage</p>
                    <p className="text-2xl font-bold text-white mt-1">72%</p>
                    <div className="mt-2 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full w-[72%] bg-[#12B891] rounded-full" />
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#101828] p-3.5 border border-slate-800">
                    <p className="text-[11px] text-slate-400">Confirmed Gaps</p>
                    <p className="text-2xl font-bold text-[#F4B45F] mt-1">2</p>
                    <p className="text-[11px] text-slate-400 mt-1">SQL, System Design</p>
                  </div>
                  <div className="rounded-xl bg-[#101828] p-3.5 border border-slate-800">
                    <p className="text-[11px] text-slate-400">Quiz Accuracy</p>
                    <p className="text-2xl font-bold text-[#8875F6] mt-1">81%</p>
                    <p className="text-[11px] text-slate-400 mt-1">6 attempts logged</p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#101828] p-4 border border-slate-800 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-300">Live Skill Gap Classification</p>
                  <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-800/80">
                    <span className="text-slate-200">Node.js &amp; REST APIs</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#12B891]/15 text-[#12B891] font-medium">Requirement Met</span>
                  </div>
                  <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-800/80">
                    <span className="text-slate-200">DBMS &amp; SQL Indexing</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#E5484D]/15 text-[#F87171] font-medium">Confirmed Gap</span>
                  </div>
                  <div className="flex items-center justify-between text-xs py-1.5">
                    <span className="text-slate-200">Docker &amp; CI/CD</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F4B45F]/15 text-[#F4B45F] font-medium">Needs More Evidence</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <Badge variant="indigo">Workflow</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-3">
              A connected preparation loop from resume to offer
            </h2>
            <p className="text-sm sm:text-base text-[#667085] mt-2">
              Every quiz, task, and project updates your real readiness state—no disconnected checklists.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {JOURNEY_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl border border-[#E5E9F2] bg-white p-6 shadow-card flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-lg bg-[#6658E8]/10 text-[#6658E8] flex items-center justify-center">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#667085]">{item.step}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#172033]">{item.title}</h3>
                  <p className="text-sm text-[#475467] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3-State Gap Intelligence + Features */}
        <section id="features" className="bg-white border-y border-[#E5E9F2] py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-4">
                <Badge variant="teal">Skill-Gap Intelligence</Badge>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Honest diagnostics: never confuse unassessed skills with confirmed gaps
                </h2>
                <p className="text-sm sm:text-base text-[#475467] leading-relaxed">
                  PathPilot evaluates role requirements alongside your self-reported baseline, quiz results,
                  task completions, and portfolio evidence to place every skill into one of three clear states.
                </p>
                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FEECEE]/50 border border-[#E5484D]/20">
                    <AlertTriangle size={18} className="text-[#E5484D] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#172033]">Confirmed Gap</p>
                      <p className="text-xs text-[#475467]">Verified diagnostic or practical evidence is below the role requirement.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FEF6E9]/70 border border-[#F4B45F]/30">
                    <HelpCircle size={18} className="text-[#D9923B] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#172033]">Needs More Evidence</p>
                      <p className="text-xs text-[#475467]">Not yet tested or missing practical proof—prompting a quick quiz or project.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#E6F8F3]/70 border border-[#12B891]/25">
                    <CheckCircle2 size={18} className="text-[#0E9374] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#172033]">Requirement Met</p>
                      <p className="text-xs text-[#475467]">Diagnostic score and supporting evidence satisfy the role target.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#E5E9F2] bg-[#F5F7FC] p-5 space-y-2">
                  <ClipboardCheck size={20} className="text-[#6658E8]" />
                  <h3 className="font-semibold text-sm">4-Mode Quiz Center</h3>
                  <p className="text-xs text-[#475467]">Practice, Timed Exam, Diagnostic, and Weak-Topic drills with instant explanations.</p>
                </div>
                <div className="rounded-xl border border-[#E5E9F2] bg-[#F5F7FC] p-5 space-y-2">
                  <Code2 size={20} className="text-[#6658E8]" />
                  <h3 className="font-semibold text-sm">DSA Practice Studio</h3>
                  <p className="text-xs text-[#475467]">17 core DSA topics, complexity logs, confidence ratings, and revision reminders.</p>
                </div>
                <div className="rounded-xl border border-[#E5E9F2] bg-[#F5F7FC] p-5 space-y-2">
                  <MessageSquareCode size={20} className="text-[#12B891]" />
                  <h3 className="font-semibold text-sm">Interview &amp; STAR Prep</h3>
                  <p className="text-xs text-[#475467]">Categorized Q&amp;A bank, self-paced mock sessions, and STAR behavioral builder.</p>
                </div>
                <div className="rounded-xl border border-[#E5E9F2] bg-[#F5F7FC] p-5 space-y-2">
                  <BarChart3 size={20} className="text-[#12B891]" />
                  <h3 className="font-semibold text-sm">Real Progress Analytics</h3>
                  <p className="text-xs text-[#475467]">Interactive Recharts views of study hours, quiz accuracy, and role coverage.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Career Roles Preview */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <Badge variant="violet">Career Roles</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-3">
                Explore real technical career pathways
              </h2>
            </div>
            <Link to="/explore-roles">
              <Button variant="outline" size="sm" icon={ArrowRight}>
                View Full Catalogue
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ROLE_HIGHLIGHTS.map((role) => (
              <div key={role.name} className="rounded-xl border border-[#E5E9F2] bg-white p-5 shadow-card">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-[#172033]">{role.name}</h3>
                  <Badge variant="neutral" size="sm">{role.tag}</Badge>
                </div>
                <p className="text-xs text-[#667085]">{role.focus}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="bg-white border-t border-[#E5E9F2] py-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold tracking-tight text-center mb-8">Frequently Asked Questions</h2>
            <div className="space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="rounded-xl border border-[#E5E9F2] bg-[#F5F7FC] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-[#172033]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={16}
                        className={`flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-[#475467] leading-relaxed">{item.a}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};

export default LandingPage;
