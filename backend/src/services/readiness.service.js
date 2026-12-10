const GapRepository = require('../repositories/gap.repository');
const RoleRepository = require('../repositories/role.repository');
const GapService = require('./gap.service');
const RecommendationService = require('./recommendation.service');

const ReadinessService = {
  async recompute(studentId, roleId) {
    if (!roleId) {
      return {
        score: null,
        status: 'NO_TARGET_ROLE',
        message: 'Please select a target career role to calculate readiness.',
      };
    }

    const requirements = await RoleRepository.getSkillRequirements(roleId);
    if (!requirements || requirements.length === 0) {
      return {
        score: null,
        status: 'ROLE_HAS_NO_SKILLS',
        message: 'Selected role has no skill requirements defined yet.',
      };
    }

    const scores = await GapRepository.getAllSkillScores(studentId);
    const scoreMap = new Map(scores.map((s) => [s.skill_id, s.current_score]));

    const assessedReqs = requirements.filter((req) => scoreMap.has(req.skill_id));
    const totalSkillsCount = requirements.length;
    const assessedSkillsCount = assessedReqs.length;
    const assessmentCoverage = parseFloat(((assessedSkillsCount / totalSkillsCount) * 100).toFixed(2));

    if (assessedSkillsCount === 0) {
      if (RecommendationService && RecommendationService.generateRecommendations) {
        try {
          await RecommendationService.generateRecommendations(studentId, roleId);
        } catch (err) {
          console.error('Recommendation generation failed:', err);
        }
      }

      return {
        score: null,
        status: 'NOT_ASSESSED',
        assessedSkillsCount: 0,
        totalSkillsCount,
        assessmentCoverage: 0,
        isFullyAssessed: false,
        message: 'No skills assessed yet.',
      };
    }

    // Role-wide weighted readiness across ALL required skills (unassessed contribute 0)
    let totalWeightSum = 0;
    let weightedAchievedSum = 0;

    for (const req of requirements) {
      const validWeight = Math.max(1, Number(req.weight) || 1);
      totalWeightSum += validWeight;

      if (scoreMap.has(req.skill_id)) {
        const currentScore = Math.max(0, Math.min(100, Number(scoreMap.get(req.skill_id)) || 0));
        const target = Math.max(1, Number(req.required_level) || 70);
        const attainmentRatio = Math.min(1, currentScore / target);
        weightedAchievedSum += attainmentRatio * 100 * validWeight;
      }
    }

    const rawScore = totalWeightSum > 0 ? weightedAchievedSum / totalWeightSum : 0;
    const score = Math.min(100, Math.max(0, parseFloat(rawScore.toFixed(2))));

    await GapRepository.upsertReadinessScore(studentId, roleId, score);
    await GapRepository.appendReadinessHistory(studentId, roleId, score);

    if (RecommendationService && RecommendationService.generateRecommendations) {
      try {
        await RecommendationService.generateRecommendations(studentId, roleId);
      } catch (err) {
        console.error('Recommendation generation failed:', err);
      }
    }

    return {
      score,
      status: assessedSkillsCount < totalSkillsCount ? 'PARTIAL' : 'ASSESSED',
      assessedSkillsCount,
      totalSkillsCount,
      assessmentCoverage,
      isFullyAssessed: assessedSkillsCount === totalSkillsCount,
    };
  },

  async getScore(studentId, roleId) {
    if (!roleId) {
      return {
        score: null,
        status: 'NO_TARGET_ROLE',
        message: 'No target role selected',
      };
    }

    const [requirements, scores, gaps] = await Promise.all([
      RoleRepository.getSkillRequirements(roleId),
      GapRepository.getAllSkillScores(studentId),
      GapService.getStudentGaps(studentId, roleId),
    ]);

    const scoreMap = new Map(scores.map((s) => [s.skill_id, s.current_score]));
    const totalSkillsCount = requirements ? requirements.length : 0;
    const assessedSkillsCount = requirements ? requirements.filter((req) => scoreMap.has(req.skill_id)).length : 0;

    const confirmedGaps = gaps.filter((g) => g.skill_state === 'confirmed_gap').length;
    const needsEvidenceCount = gaps.filter((g) => g.skill_state === 'needs_more_evidence').length;
    const metCount = gaps.filter((g) => g.skill_state === 'requirement_met').length;

    if (assessedSkillsCount === 0) {
      return {
        score: null,
        status: 'NOT_ASSESSED',
        assessedSkillsCount: 0,
        totalSkillsCount,
        assessmentCoverage: 0,
        isFullyAssessed: false,
        confirmedGaps,
        needsEvidenceCount,
        metCount,
        message: 'Take a diagnostic assessment to calculate your readiness score.',
      };
    }

    const recomputed = await this.recompute(studentId, roleId);
    return {
      ...recomputed,
      confirmedGaps,
      needsEvidenceCount,
      metCount,
    };
  },

  async getHistory(studentId, roleId) {
    if (!roleId) return [];
    return await GapRepository.getReadinessHistory(studentId, roleId);
  },
};

module.exports = ReadinessService;
