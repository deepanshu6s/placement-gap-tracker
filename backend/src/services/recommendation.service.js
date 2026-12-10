const RecommendationRepository = require('../repositories/recommendation.repository');
const GapRepository = require('../repositories/gap.repository');
const RoleRepository = require('../repositories/role.repository');
const PreparationRepository = require('../repositories/preparation.repository');

const RecommendationService = {
  async generateRecommendations(studentId, roleId) {
    if (!roleId) return [];

    // Get skill gaps and requirements
    let gaps = await GapRepository.getSkillGaps(studentId, roleId);
    if (!gaps || gaps.length === 0) {
      const GapService = require('./gap.service');
      gaps = await GapService.recompute(studentId, roleId);
    }
    if (!gaps || gaps.length === 0) return [];
    
    // Get role requirements for weights
    const requirements = await RoleRepository.getSkillRequirements(roleId);
    const weightMap = new Map(requirements.map(req => [req.skill_id, req.weight]));

    // Fetch all current scores to check for regression
    const skillScores = await GapRepository.getAllSkillScores(studentId);
    const bestScoreMap = new Map(skillScores.map(s => [s.skill_id, s.best_score]));
    const currentScoreMap = new Map(skillScores.map(s => [s.skill_id, s.current_score]));

    const generated = [];

    // Evaluate rules for each gap
    for (const gap of gaps) {
      const weight = weightMap.get(gap.skill_id) || 1;
      const priorityScore = gap.gap * weight; // Based on formula
      
      let ruleFired = false;

      // R01 & R02: Never assessed
      if (!gap.is_assessed) {
        const p = weight >= 4 ? 'high' : 'medium';
        generated.push({
          skill_id: gap.skill_id,
          priority: p,
          recommendation_type: 'take_assessment',
          message: `Take an assessment to determine your baseline proficiency.`,
          priorityScore: weight >= 4 ? 1000 : 500, // Artificial boost to ensure they are at top
          gap_change: 0 // Not applicable
        });
        continue; // skip other rules
      }

      // R03 & R03b: Critical Gap
      if (gap.gap_category === 'critical') {
        generated.push({
          skill_id: gap.skill_id,
          priority: 'high',
          recommendation_type: 'study_resource',
          message: `Critical gap detected (${gap.gap} pts below requirement). Review foundational concepts immediately.`,
          priorityScore: priorityScore + 100,
          gap_change: gap.gap
        });
        
        generated.push({
          skill_id: gap.skill_id,
          priority: 'high',
          recommendation_type: 'practice_skill',
          message: `Intense practice needed to close critical gap.`,
          priorityScore,
          gap_change: gap.gap
        });
        ruleFired = true;
      }

      // R06: No prep in 7 days & gap >= medium
      if (!ruleFired && (gap.gap_category === 'medium' || gap.gap_category === 'critical')) {
        const hasPrep = await PreparationRepository.hasRecentPrepForSkill(studentId, gap.skill_id, 7);
        if (!hasPrep) {
          generated.push({
            skill_id: gap.skill_id,
            priority: 'high',
            recommendation_type: 'practice_skill',
            message: `You haven't logged any practice for this skill in the last 7 days. Consistency is key.`,
            priorityScore: priorityScore + 50,
            gap_change: gap.gap
          });
          ruleFired = true;
        }
      }

      // R04: Medium gap
      if (!ruleFired && gap.gap_category === 'medium') {
        generated.push({
          skill_id: gap.skill_id,
          priority: 'medium',
          recommendation_type: 'practice_skill',
          message: `Moderate gap (${gap.gap} pts). Dedicated practice will bring you to requirement.`,
          priorityScore,
          gap_change: gap.gap
        });
        ruleFired = true;
      }

      // R07: Regression check
      const currentScore = currentScoreMap.get(gap.skill_id);
      const bestScore = bestScoreMap.get(gap.skill_id);
      if (!ruleFired && currentScore !== undefined && bestScore !== undefined && currentScore < bestScore - 15) {
        generated.push({
          skill_id: gap.skill_id,
          priority: 'medium',
          recommendation_type: 'review_weak_area',
          message: `Score regression detected (dropped by ${bestScore - currentScore} pts). Review past mistakes.`,
          priorityScore: priorityScore + 25,
          gap_change: gap.gap
        });
        ruleFired = true;
      }

      // R05: Small gap
      if (!ruleFired && gap.gap_category === 'small') {
        generated.push({
          skill_id: gap.skill_id,
          priority: 'low',
          recommendation_type: 'review_weak_area',
          message: `Small gap (${gap.gap} pts). Light review needed to meet requirement.`,
          priorityScore,
          gap_change: gap.gap
        });
        ruleFired = true;
      }
    }

    // Sort by priorityScore desc
    generated.sort((a, b) => b.priorityScore - a.priorityScore);

    // Apply Max 10 rule
    const top10 = generated.slice(0, 10);

    // Save to DB using bulkUpsert
    if (top10.length > 0) {
      await RecommendationRepository.bulkUpsert(studentId, roleId, top10);
    }

    return top10;
  },

  async getActiveRecommendations(studentId, roleId) {
    if (!roleId) return [];
    let recs = await RecommendationRepository.getActiveRecommendations(studentId, roleId);
    if (!recs || recs.length === 0) {
      recs = await this.generateRecommendations(studentId, roleId);
    }
    return recs;
  },

  async dismiss(id, studentId) {
    return await RecommendationRepository.dismiss(id, studentId);
  },

  async getCoachInsights(studentId, roleId) {
    if (!roleId) {
      return {
        insight_source: 'rule_based_engine',
        target_role: null,
        cards: [],
        recommendations: [],
      };
    }

    const GapService = require('./gap.service');
    const EvidenceRepository = require('../repositories/evidence.repository');
    const TaskProgressRepository = require('../repositories/taskProgress.repository');
    const { getSkillContent } = require('../data/skillContent');

    const [role, gaps, recommendations, evidences, taskRows] = await Promise.all([
      RoleRepository.findById(roleId),
      GapService.getStudentGaps(studentId, roleId),
      this.getActiveRecommendations(studentId, roleId),
      EvidenceRepository.findByStudent(studentId),
      TaskProgressRepository.findByStudentId(studentId),
    ]);

    const confirmedGaps = gaps.filter((g) => g.skill_state === 'confirmed_gap');
    const needsEvidence = gaps.filter((g) => g.skill_state === 'needs_more_evidence');
    const topPriority = gaps[0] || null;
    const importantSkills = [...gaps].sort((a, b) => (b.weight || 0) - (a.weight || 0)).slice(0, 3);
    const evidenceSkillIds = new Set(evidences.map((e) => e.skill_id));
    const missingEvidenceSkills = gaps.filter((g) => !evidenceSkillIds.has(g.skill_id)).slice(0, 3);
    const inProgressTasks = taskRows.filter((t) => t.status === 'in_progress');

    const topContent = topPriority ? getSkillContent(topPriority.skill_name, topPriority.skill_category) : null;

    const cards = [
      {
        question: 'What should I study next?',
        answer: topPriority
          ? `Focus on ${topPriority.skill_name} (${topPriority.priority_reason}).`
          : 'Select a target role to generate your study priority.',
        action_url: topPriority ? `/student/skills/${topPriority.skill_id}` : '/student/roles',
        action_label: topPriority ? `Open ${topPriority.skill_name}` : 'Select Role',
      },
      {
        question: 'What is my biggest skill gap?',
        answer:
          confirmedGaps.length > 0
            ? `${confirmedGaps[0].skill_name}: verified at ${confirmedGaps[0].current_score}% vs ${confirmedGaps[0].required_level}% target.`
            : 'No confirmed diagnostic gaps yet—verify unassessed skills via quizzes.',
        action_url: confirmedGaps[0] ? `/student/assessments/${confirmedGaps[0].skill_id}` : '/student/skill-gaps',
        action_label: confirmedGaps[0] ? 'Retake Diagnostic' : 'View Gap Matrix',
      },
      {
        question: 'Which skills are most important for my target role?',
        answer:
          importantSkills.length > 0
            ? importantSkills.map((s) => `${s.skill_name} (weight ${s.weight}/5)`).join(', ')
            : 'No role skills configured.',
        action_url: '/student/roles',
        action_label: 'Inspect Role Map',
      },
      {
        question: 'Which quiz topics should I revise?',
        answer:
          confirmedGaps.length > 0
            ? `Revise ${confirmedGaps.slice(0, 2).map((g) => g.skill_name).join(' and ')} using Weak Topic Practice.`
            : needsEvidence.length > 0
            ? `Take diagnostic quizzes for ${needsEvidence.slice(0, 2).map((g) => g.skill_name).join(' and ')}.`
            : 'All target skills meet benchmarks—practice timed mock quizzes to stay sharp.',
        action_url: '/student/assessments',
        action_label: 'Open Quiz Center',
      },
      {
        question: 'What practical project could demonstrate my top gap?',
        answer: topContent?.miniChallenge
          ? `${topContent.miniChallenge.title}: ${topContent.miniChallenge.description || topContent.miniChallenge.prompt || ''}`
          : 'Build a small end-to-end project with automated tests and link it in your Evidence Portfolio.',
        action_url: topPriority ? `/student/skills/${topPriority.skill_id}` : '/student/evidence',
        action_label: 'View Mini Challenge',
      },
      {
        question: 'What evidence am I missing?',
        answer:
          missingEvidenceSkills.length > 0
            ? `No portfolio evidence attached yet for: ${missingEvidenceSkills.map((s) => s.skill_name).join(', ')}.`
            : 'All target-role skills have at least one evidence item linked.',
        action_url: '/student/evidence',
        action_label: 'Open Portfolio',
      },
      {
        question: 'Which roadmap tasks are currently in progress?',
        answer:
          inProgressTasks.length > 0
            ? `You have ${inProgressTasks.length} task(s) marked In Progress.`
            : 'No tasks currently in progress—start your top-priority skill module.',
        action_url: '/student/roadmap',
        action_label: 'Open Roadmap',
      },
    ];

    return {
      insight_source: 'rule_based_engine',
      target_role: role ? { id: role.id, name: role.name } : null,
      cards,
      recommendations,
    };
  },
};

module.exports = RecommendationService;
