const {
  detectFileTypeByMagicBytes,
  parseResumeText,
} = require('../../src/utils/resumeParser.utils');
const GapService = require('../../src/services/gap.service');
const AssessmentService = require('../../src/services/assessment.service');
const AssessmentRepository = require('../../src/repositories/assessment.repository');

describe('PathPilot Core Business Logic & Security Unit Tests', () => {
  describe('Resume Upload Magic-Byte & Extraction Safety', () => {
    it('accepts valid PDF magic bytes and rejects spoofed executable signatures', () => {
      const pdfBuf = Buffer.from('%PDF-1.4\nSample Resume');
      expect(detectFileTypeByMagicBytes(pdfBuf, 'resume.pdf')).toEqual({
        ext: 'pdf',
        mime: 'application/pdf',
      });

      const exeBuf = Buffer.from([0x4d, 0x5a, 0x90, 0x00]); // MZ header
      expect(detectFileTypeByMagicBytes(exeBuf, 'resume.pdf')).toBeNull();
    });

    it('extracts languages and tools from text without fabricating missing fields', () => {
      const text = 'Aarav Sharma\naarav@example.edu\nB.Tech Computer Science 2026\nSkills: JavaScript, React, PostgreSQL, Docker';
      const parsed = parseResumeText(text);
      expect(parsed.full_name).toBe('Aarav Sharma');
      expect(parsed.email).toBe('aarav@example.edu');
      expect(parsed.branch).toBe('CS');
      expect(parsed.graduation_year).toBe(2026);
      expect(parsed.programming_languages).toContain('JavaScript');
      expect(parsed.frameworks).toContain('React');
      expect(parsed.tools).toEqual(expect.arrayContaining(['PostgreSQL', 'Docker']));
      expect(parsed.certifications).toEqual([]);
    });
  });

  describe('3-State Skill Gap Classification & Priority Engine', () => {
    it('classifies unassessed skills as needs_more_evidence instead of confirmed_gap', () => {
      const state = GapService.classifySkillState({
        isAssessed: false,
        currentScore: 0,
        requiredLevel: 80,
        evidenceCount: 0,
        selfLevel: 'intermediate',
      });
      expect(state).toBe('needs_more_evidence');
    });

    it('classifies assessed skills below target as confirmed_gap and above target as requirement_met', () => {
      expect(
        GapService.classifySkillState({
          isAssessed: true,
          currentScore: 45,
          requiredLevel: 75,
          evidenceCount: 1,
          selfLevel: 'basic',
        })
      ).toBe('confirmed_gap');

      expect(
        GapService.classifySkillState({
          isAssessed: true,
          currentScore: 85,
          requiredLevel: 75,
          evidenceCount: 1,
          selfLevel: 'advanced',
        })
      ).toBe('requirement_met');
    });

    it('computes transparent priority tier and explanation reason', () => {
      const p = GapService.computePriority({
        weight: 5,
        requiredLevel: 80,
        currentScore: 30,
        isAssessed: true,
        skillState: 'confirmed_gap',
        hasStartedWork: false,
        evidenceCount: 0,
      });
      expect(p.priority_tier).toBe('critical');
      expect(p.priority_score).toBeGreaterThan(150);
      expect(p.priority_reason).toContain('Role weight 5/5');
      expect(p.priority_reason).toContain('50% below 80% target');
    });
  });

  describe('Assessment Server-Side Security Validation', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('rejects submission when timed assessment exceeds time_limit_minutes', async () => {
      const twoHoursAgo = new Date(Date.now() - 120 * 60 * 1000).toISOString();
      jest.spyOn(AssessmentRepository, 'findAttemptById').mockResolvedValue({
        id: 'att-1',
        student_id: 'stu-1',
        skill_id: 'sk-1',
        status: 'in_progress',
        mode: 'timed',
        time_limit_minutes: 15,
        started_at: twoHoursAgo,
      });
      const timeoutSpy = jest.spyOn(AssessmentRepository, 'timeoutAttempt').mockResolvedValue({});

      await expect(AssessmentService.submitAttempt('att-1', 'stu-1', [])).rejects.toThrow(
        'Assessment time limit exceeded'
      );
      expect(timeoutSpy).toHaveBeenCalledWith('att-1');
    });

    it('rejects duplicate question IDs and foreign question IDs on submit', async () => {
      jest.spyOn(AssessmentRepository, 'findAttemptById').mockResolvedValue({
        id: 'att-2',
        student_id: 'stu-1',
        skill_id: 'sk-1',
        status: 'in_progress',
        mode: 'diagnostic',
        time_limit_minutes: 15,
        started_at: new Date().toISOString(),
      });
      jest.spyOn(AssessmentRepository, 'getAttemptQuestionIds').mockResolvedValue(['q-1', 'q-2']);

      await expect(
        AssessmentService.submitAttempt('att-2', 'stu-1', [
          { question_id: 'q-1', selected_option_id: null },
          { question_id: 'q-1', selected_option_id: null },
        ])
      ).rejects.toThrow('Duplicate question submission');

      await expect(
        AssessmentService.submitAttempt('att-2', 'stu-1', [
          { question_id: 'q-999', selected_option_id: null },
        ])
      ).rejects.toThrow('does not belong to this attempt');
    });
  });
});
