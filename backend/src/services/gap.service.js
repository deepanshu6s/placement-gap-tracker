const GapRepository = require('../repositories/gap.repository');
const RoleRepository = require('../repositories/role.repository');
const BaselineRepository = require('../repositories/baseline.repository');
const EvidenceRepository = require('../repositories/evidence.repository');
const TaskProgressRepository = require('../repositories/taskProgress.repository');

const BASELINE_ESTIMATE = {
  not_familiar: 10,
  beginner: 25,
  basic: 40,
  intermediate: 65,
  proficient: 85,
  advanced: 92,
  not_sure: 20,
};

const GapService = {
  getGapCategory(gapValue, isAssessed = true) {
    if (!isAssessed) return 'medium';
    if (gapValue <= 0) return 'none';
    if (gapValue <= 15) return 'small';
    if (gapValue <= 35) return 'medium';
    return 'critical';
  },

  /**
   * Central 3-state skill classification (Part 6.1):
   * - confirmed_gap: Diagnostic score (or practical evidence) shows shortfall vs required_level
   * - needs_more_evidence: Unassessed and lacks practical evidence to confirm ability
   * - requirement_met: Diagnostic score >= required_level
   */
  classifySkillState({ isAssessed, currentScore, requiredLevel, evidenceCount, selfLevel }) {
    if (isAssessed) {
      if (currentScore >= requiredLevel) {
        return 'requirement_met';
      }
      return 'confirmed_gap';
    }
    if (evidenceCount > 0 && selfLevel && ['intermediate', 'proficient', 'advanced'].includes(selfLevel)) {
      return 'needs_more_evidence';
    }
    if (selfLevel && ['not_familiar', 'beginner'].includes(selfLevel) && evidenceCount === 0) {
      return 'needs_more_evidence';
    }
    return 'needs_more_evidence';
  },

  /**
   * Central transparent priority calculation (Part 6.3).
   * Explains why each gap has its priority tier.
   */
  computePriority({ weight = 3, requiredLevel = 70, currentScore = 0, isAssessed, skillState, hasStartedWork, evidenceCount }) {
    const effectiveWeight = Math.max(1, Math.min(5, Number(weight) || 3));
    const shortfall = isAssessed ? Math.max(0, requiredLevel - currentScore) : Math.round(requiredLevel * 0.5);
    const confidenceFactor = isAssessed ? 1.25 : 0.85;
    const progressBonus = hasStartedWork ? -10 : 0;

    let score = Math.round(shortfall * effectiveWeight * confidenceFactor + progressBonus);
    if (skillState === 'requirement_met') score = 0;

    let tier = 'low';
    if (skillState === 'confirmed_gap') {
      if (score >= 150 || (shortfall >= 30 && effectiveWeight >= 4)) tier = 'critical';
      else if (score >= 75) tier = 'high';
      else tier = 'medium';
    } else if (skillState === 'needs_more_evidence') {
      tier = effectiveWeight >= 4 ? 'high' : 'medium';
    }

    const reasons = [];
    reasons.push(`Role weight ${effectiveWeight}/5`);
    if (skillState === 'confirmed_gap') {
      reasons.push(`verified score ${currentScore}% is ${shortfall}% below ${requiredLevel}% target`);
    } else if (skillState === 'needs_more_evidence') {
      reasons.push(evidenceCount > 0 ? 'has evidence but lacks diagnostic quiz verification' : 'no diagnostic quiz or evidence yet');
    } else {
      reasons.push(`verified score ${currentScore}% meets ${requiredLevel}% target`);
    }
    if (hasStartedWork && skillState !== 'requirement_met') {
      reasons.push('active tasks in progress');
    }

    return {
      priority_score: Math.max(0, score),
      priority_tier: tier,
      priority_reason: reasons.join(' • '),
    };
  },

  async recompute(studentId, roleId) {
    if (!roleId) return [];

    const requirements = await RoleRepository.getSkillRequirements(roleId);
    if (!requirements || requirements.length === 0) {
      await GapRepository.upsertSkillGaps(studentId, roleId, []);
      return [];
    }

    const [scores, baselines, evidences, taskProgress] = await Promise.all([
      GapRepository.getAllSkillScores(studentId),
      BaselineRepository.findByStudentId(studentId),
      EvidenceRepository.findByStudentId(studentId),
      TaskProgressRepository.findByStudentId(studentId),
    ]);

    const scoreMap = new Map(scores.map((s) => [s.skill_id, s.current_score]));
    const baselineMap = new Map(baselines.map((b) => [b.skill_id, b.proficiency_level]));
    const evidenceCountMap = new Map();
    for (const ev of evidences) {
      evidenceCountMap.set(ev.skill_id, (evidenceCountMap.get(ev.skill_id) || 0) + 1);
    }
    const startedSkillSet = new Set(
      taskProgress.filter((t) => t.status !== 'not_started').map((t) => t.skill_id)
    );

    const gaps = requirements.map((req) => {
      const isAssessed = scoreMap.has(req.skill_id);
      const currentScore = isAssessed ? scoreMap.get(req.skill_id) : 0;
      const rawGap = req.required_level - currentScore;
      const gapValue = isAssessed ? Math.max(0, rawGap) : req.required_level;
      const gapCategory = this.getGapCategory(gapValue, isAssessed);

      return {
        skill_id: req.skill_id,
        skill_name: req.skill_name,
        skill_category: req.skill_category,
        required_level: req.required_level,
        current_score: currentScore,
        gap: gapValue,
        gap_category: gapCategory,
        is_assessed: isAssessed,
        _meta: {
          weight: req.weight,
          selfLevel: baselineMap.get(req.skill_id) || null,
          evidenceCount: evidenceCountMap.get(req.skill_id) || 0,
          hasStartedWork: startedSkillSet.has(req.skill_id),
        },
      };
    });

    await GapRepository.upsertSkillGaps(studentId, roleId, gaps);
    return await this.getStudentGaps(studentId, roleId);
  },

  async getStudentGaps(studentId, roleId) {
    if (!roleId) {
      return await GapRepository.getSkillGapsForStudent(studentId);
    }

    const requirements = await RoleRepository.getSkillRequirements(roleId);
    const existingGaps = await GapRepository.getSkillGaps(studentId, roleId);

    if (requirements && requirements.length > 0 && existingGaps.length !== requirements.length) {
      return await this.recompute(studentId, roleId);
    }

    const [baselines, evidences, taskProgress] = await Promise.all([
      BaselineRepository.findByStudentId(studentId),
      EvidenceRepository.findByStudentId(studentId),
      TaskProgressRepository.findByStudentId(studentId),
    ]);

    const reqMap = new Map((requirements || []).map((r) => [r.skill_id, r]));
    const baselineMap = new Map(baselines.map((b) => [b.skill_id, b.proficiency_level]));
    const evidenceCountMap = new Map();
    for (const ev of evidences) {
      evidenceCountMap.set(ev.skill_id, (evidenceCountMap.get(ev.skill_id) || 0) + 1);
    }
    const startedSkillSet = new Set(
      taskProgress.filter((t) => t.status !== 'not_started').map((t) => t.skill_id)
    );

    const enriched = existingGaps.map((g) => {
      const req = reqMap.get(g.skill_id);
      const weight = req?.weight || 3;
      const selfLevel = baselineMap.get(g.skill_id) || null;
      const evidenceCount = evidenceCountMap.get(g.skill_id) || 0;
      const hasStartedWork = startedSkillSet.has(g.skill_id);

      const skillState = this.classifySkillState({
        isAssessed: g.is_assessed,
        currentScore: g.current_score,
        requiredLevel: g.required_level,
        evidenceCount,
        selfLevel,
      });

      const priority = this.computePriority({
        weight,
        requiredLevel: g.required_level,
        currentScore: g.current_score,
        isAssessed: g.is_assessed,
        skillState,
        hasStartedWork,
        evidenceCount,
      });

      return {
        ...g,
        weight,
        skill_state: skillState,
        self_reported_level: selfLevel,
        estimated_baseline_score: selfLevel ? BASELINE_ESTIMATE[selfLevel] || null : null,
        evidence_count: evidenceCount,
        has_started_work: hasStartedWork,
        ...priority,
      };
    });

    enriched.sort((a, b) => b.priority_score - a.priority_score);
    return enriched;
  },
};

module.exports = GapService;
