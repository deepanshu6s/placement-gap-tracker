const RoleRepository = require('../repositories/role.repository');
const GapRepository = require('../repositories/gap.repository');
const BaselineRepository = require('../repositories/baseline.repository');
const PreparationRepository = require('../repositories/preparation.repository');
const StudentRepository = require('../repositories/student.repository');
const TaskProgressRepository = require('../repositories/taskProgress.repository');
const EvidenceRepository = require('../repositories/evidence.repository');
const GapService = require('./gap.service');
const { getSkillContent } = require('../data/skillContent');

const RoadmapService = {
  async getRoadmap(studentId, explicitRoleId = null) {
    let roleId = explicitRoleId;
    if (!roleId) {
      const profile = await StudentRepository.findById(studentId);
      roleId = profile?.target_role_id || null;
    }

    const emptyMetrics = {
      total_skills: 0,
      skills_with_baseline: 0,
      skills_in_progress: 0,
      skills_meeting_target: 0,
      skills_needing_attention: 0,
      total_prep_hours: 0,
      tasks_completed: 0,
      tasks_in_progress: 0,
      evidence_total: 0,
    };

    if (!roleId) {
      return { target_role: null, items: [], metrics: emptyMetrics };
    }

    const role = await RoleRepository.findById(roleId);
    const requirements = await RoleRepository.getSkillRequirements(roleId);
    if (!requirements || requirements.length === 0) {
      return {
        target_role: role ? { id: role.id, name: role.name, description: role.description } : null,
        items: [],
        metrics: emptyMetrics,
      };
    }

    const [baselines, skillScores, prepActivities, taskRows, evidenceList] = await Promise.all([
      BaselineRepository.findByStudentId(studentId),
      GapRepository.getAllSkillScores(studentId),
      PreparationRepository.findByStudentId(studentId),
      TaskProgressRepository.findByStudentId(studentId),
      EvidenceRepository.findByStudent(studentId),
    ]);

    const baselineMap = new Map(baselines.map((b) => [b.skill_id, b]));
    const scoreMap = new Map(skillScores.map((s) => [s.skill_id, s]));

    const prepHoursBySkill = new Map();
    let totalPrepHours = 0;
    for (const act of prepActivities) {
      const hrs = Number(act.duration_hours) || 0;
      totalPrepHours += hrs;
      if (act.skill_id) {
        prepHoursBySkill.set(act.skill_id, (prepHoursBySkill.get(act.skill_id) || 0) + hrs);
      }
    }

    const tasksBySkill = new Map();
    let totalCompletedTasks = 0;
    let totalInProgressTasks = 0;
    for (const row of taskRows) {
      if (!tasksBySkill.has(row.skill_id)) tasksBySkill.set(row.skill_id, []);
      tasksBySkill.get(row.skill_id).push(row);
      if (row.status === 'completed') totalCompletedTasks++;
      else if (row.status === 'in_progress') totalInProgressTasks++;
    }

    const evidenceBySkill = new Map();
    for (const ev of evidenceList) {
      if (!evidenceBySkill.has(ev.skill_id)) evidenceBySkill.set(ev.skill_id, []);
      evidenceBySkill.get(ev.skill_id).push(ev);
    }

    let skillsWithBaseline = 0;
    let skillsInProgress = 0;
    let skillsMeetingTarget = 0;
    let skillsNeedingAttention = 0;

    const items = requirements.map((req) => {
      const baseline = baselineMap.get(req.skill_id);
      const scoreRecord = scoreMap.get(req.skill_id);
      const prepHours = parseFloat((prepHoursBySkill.get(req.skill_id) || 0).toFixed(1));
      const content = getSkillContent(req.skill_name, req.skill_category);

      const selfLevel = baseline ? baseline.proficiency_level : null;
      if (selfLevel) skillsWithBaseline++;

      const isAssessed = Boolean(scoreRecord);
      const diagnosticScore = isAssessed ? Number(scoreRecord.current_score) : null;
      const skillTasks = tasksBySkill.get(req.skill_id) || [];
      const skillEvidences = evidenceBySkill.get(req.skill_id) || [];

      const skillState = GapService.classifySkillState({
        isAssessed,
        currentScore: diagnosticScore || 0,
        requiredLevel: req.required_level,
        evidenceCount: skillEvidences.length,
        selfLevel,
      });

      const hasStartedWork = skillTasks.some((t) => t.status !== 'not_started') || prepHours > 0;
      const priorityInfo = GapService.computePriority({
        weight: req.weight,
        requiredLevel: req.required_level,
        currentScore: diagnosticScore || 0,
        isAssessed,
        skillState,
        hasStartedWork,
        evidenceCount: skillEvidences.length,
      });

      const priorityRankMap = { critical: 4, high: 3, medium: 2, low: 1 };
      let statusLabel = 'Needs More Evidence';
      let recommendedAction = 'Take a diagnostic quiz or attach practical evidence to verify your level.';
      let expectedOutcome = 'Establishes verified proficiency for this role requirement.';

      if (skillState === 'requirement_met') {
        statusLabel = 'Requirement Met';
        recommendedAction = 'Maintain with periodic revision or add a showcase project.';
        expectedOutcome = 'Solidified strength for technical interviews.';
        skillsMeetingTarget++;
      } else if (skillState === 'confirmed_gap') {
        statusLabel = priorityInfo.priority_tier === 'critical' ? 'Confirmed Critical Gap' : 'Confirmed Gap';
        recommendedAction = `Complete the ${content.learningTasks?.length || 4} learning tasks and retake the diagnostic quiz.`;
        expectedOutcome = `Raise verified score from ${diagnosticScore}% to ${req.required_level}%+.`;
        skillsNeedingAttention++;
      } else {
        skillsInProgress++;
      }

      const completedForSkill = skillTasks.filter((t) => t.status === 'completed').length;
      const inProgressForSkill = skillTasks.filter((t) => t.status === 'in_progress').length;
      const totalTasksForSkill = (content.learningTasks || []).length;

      return {
        skill_id: req.skill_id,
        skill_name: req.skill_name,
        skill_category: req.skill_category,
        required_level: req.required_level,
        weight: req.weight,
        skill_state: skillState,
        priority: priorityInfo.priority_tier,
        priority_score: priorityInfo.priority_score,
        priority_rank: priorityRankMap[priorityInfo.priority_tier] || 2,
        priority_reason: priorityInfo.priority_reason,
        status: skillState,
        status_label: statusLabel,
        reason: priorityInfo.priority_reason,
        recommended_action: recommendedAction,
        expected_outcome: expectedOutcome,
        action_url: `/student/skills/${req.skill_id}`,
        self_reported_level: selfLevel,
        diagnostic_score: diagnosticScore,
        prep_hours: prepHours,
        prerequisites: content.prerequisites || [],
        mini_challenge: content.miniChallenge || null,
        top_resource: content.resources?.[0] || null,
        task_metrics: {
          total_tasks: totalTasksForSkill,
          completed_tasks: completedForSkill,
          in_progress_tasks: inProgressForSkill,
        },
        evidence_metrics: {
          total_evidence: skillEvidences.length,
          external_links: skillEvidences.filter((e) => e.source_kind === 'external_link' || e.url).length,
          uploaded_files: skillEvidences.filter((e) => e.source_kind === 'uploaded_file').length,
          self_reported: skillEvidences.filter((e) => e.source_kind === 'self_reported').length,
        },
        evidence_count: skillEvidences.length,
      };
    });

    items.sort((a, b) => {
      if (b.priority_score !== a.priority_score) return b.priority_score - a.priority_score;
      return (b.weight || 0) - (a.weight || 0);
    });

    return {
      target_role: role ? { id: role.id, name: role.name, description: role.description } : null,
      items,
      metrics: {
        total_skills: requirements.length,
        skills_with_baseline: skillsWithBaseline,
        skills_in_progress: skillsInProgress,
        skills_meeting_target: skillsMeetingTarget,
        skills_needing_attention: skillsNeedingAttention,
        total_prep_hours: parseFloat(totalPrepHours.toFixed(1)),
        tasks_completed: totalCompletedTasks,
        tasks_in_progress: totalInProgressTasks,
        evidence_total: evidenceList.length,
      },
    };
  },
};

module.exports = RoadmapService;
