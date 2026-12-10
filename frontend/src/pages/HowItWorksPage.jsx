import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Compass,
  SlidersHorizontal,
  Target,
  Map,
  ClipboardCheck,
  FolderGit2,
  BarChart3,
  ArrowRight,
} from 'lucide-react';
import { PublicHeader } from '../components/layout/PublicHeader';
import { PublicFooter } from '../components/layout/PublicFooter';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

const STEPS = [
  {
    num: '01',
    title: 'Upload & Review Resume',
    summary: 'Drop your PDF, DOCX, or TXT resume. PathPilot extracts your education, languages, frameworks, and tools for your review—never inventing missing credentials.',
    icon: FileText,
  },
  {
    num: '02',
    title: 'Select Target Career Role',
    summary: 'Pick a primary role like Software Engineer, Full Stack Developer, or Cloud Engineer. Switch roles anytime without losing your history.',
    icon: Compass,
  },
  {
    num: '03',
    title: 'Establish Skill Baseline',
    summary: 'Rate your familiarity on a 5-level scale so PathPilot distinguishes what you know from what still needs diagnostic verification.',
    icon: SlidersHorizontal,
  },
  {
    num: '04',
    title: 'Discover 3-State Skill Gaps',
    summary: 'See Confirmed Gaps, Needs More Evidence, and Requirement Met skills with transparent priority explanations.',
    icon: Target,
  },
  {
    num: '05',
    title: 'Follow Personalized Roadmap',
    summary: 'Work through dependency-ordered learning modules, tasks, and mini-projects tailored to your highest-impact gaps.',
    icon: Map,
  },
  {
    num: '06',
    title: 'Practice Assessments & DSA',
    summary: 'Take Practice, Timed, Diagnostic, and Weak-Topic quizzes, and drill 17 DSA topics with complexity notes.',
    icon: ClipboardCheck,
  },
  {
    num: '07',
    title: 'Build Evidence Portfolio',
    summary: 'Attach GitHub repositories, live demos, certifications, and project writeups directly to target skills.',
    icon: FolderGit2,
  },
  {
    num: '08',
    title: 'Monitor Progress & Apply',
    summary: 'Track study streaks, readiness trends, mock interviews, STAR stories, and job applications in one workspace.',
    icon: BarChart3,
  },
];

export const HowItWorksPage = () => (
  <div className="min-h-screen flex flex-col bg-[#F5F7FC] text-[#172033]">
    <PublicHeader />
    <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="max-w-2xl space-y-3">
        <Badge variant="indigo">Student Journey</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          How PathPilot takes you from resume to placement-ready
        </h1>
        <p className="text-base text-[#475467]">
          Every step feeds real data into the next—turning scattered preparation into a measurable plan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {STEPS.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.num} className="rounded-xl border border-[#E5E9F2] bg-white p-6 shadow-card flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-11 h-11 rounded-xl bg-[#6658E8]/10 text-[#6658E8] flex items-center justify-center">
                  <Icon size={20} />
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#6658E8]">STEP {s.num}</span>
                </div>
                <h2 className="text-base font-semibold text-[#172033]">{s.title}</h2>
                <p className="text-sm text-[#475467] leading-relaxed">{s.summary}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-[#101828] text-white p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold">Ready to map your placement path?</h2>
          <p className="text-sm text-slate-300 mt-1">Create a student account and upload your resume in under 2 minutes.</p>
        </div>
        <Link to="/register">
          <Button size="lg" icon={ArrowRight}>Get Started</Button>
        </Link>
      </div>
    </main>
    <PublicFooter />
  </div>
);

export default HowItWorksPage;
