const PlannerRepository = require('../repositories/planner.repository');
const PreparationRepository = require('../repositories/preparation.repository');

function computeStreakDays(activities) {
  if (!activities || activities.length === 0) return 0;
  const dates = new Set(
    activities.map((a) => new Date(a.activity_date).toISOString().slice(0, 10))
  );
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const key = cursor.toISOString().slice(0, 10);
    if (dates.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      // Allow streak to still count if yesterday was active and today hasn't been logged yet
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

const PlannerService = {
  async getPlannerOverview(studentId) {
    const [target, tasks, sessions] = await Promise.all([
      PlannerRepository.getTarget(studentId),
      PlannerRepository.getTasks(studentId),
      PreparationRepository.findByStudentId(studentId),
    ]);

    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);

    const weeklyHoursLogged = sessions
      .filter((s) => new Date(s.activity_date) >= weekAgo)
      .reduce((acc, s) => acc + (Number(s.duration_hours) || 0), 0);

    const subjectMap = new Map();
    for (const s of sessions) {
      const key = s.skill_name || s.activity_type || 'General';
      subjectMap.set(key, (subjectMap.get(key) || 0) + (Number(s.duration_hours) || 0));
    }
    const subject_distribution = Array.from(subjectMap.entries()).map(([subject, hours]) => ({
      subject,
      hours: parseFloat(hours.toFixed(1)),
    }));

    return {
      weekly_hours_target: Number(target.weekly_hours_target) || 12,
      weekly_hours_logged: parseFloat(weeklyHoursLogged.toFixed(1)),
      streak_days: computeStreakDays(sessions),
      tasks,
      sessions,
      subject_distribution,
    };
  },

  async setWeeklyTarget(studentId, weeklyHours) {
    return PlannerRepository.upsertTarget(studentId, weeklyHours);
  },

  async createTask(studentId, data) {
    return PlannerRepository.createTask(studentId, data);
  },

  async updateTask(id, studentId, data) {
    return PlannerRepository.updateTask(id, studentId, data);
  },

  async deleteTask(id, studentId) {
    return PlannerRepository.deleteTask(id, studentId);
  },
};

module.exports = PlannerService;
