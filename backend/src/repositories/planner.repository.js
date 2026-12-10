const { query } = require('../config/db');

const PlannerRepository = {
  async getTarget(studentId) {
    const res = await query('SELECT * FROM study_targets WHERE student_id = $1', [studentId]);
    return res.rows[0] || { student_id: studentId, weekly_hours_target: 12 };
  },

  async upsertTarget(studentId, weeklyHours) {
    const res = await query(
      `INSERT INTO study_targets (student_id, weekly_hours_target, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (student_id) DO UPDATE SET
         weekly_hours_target = EXCLUDED.weekly_hours_target,
         updated_at = NOW()
       RETURNING *`,
      [studentId, weeklyHours]
    );
    return res.rows[0];
  },

  async getTasks(studentId) {
    const res = await query(
      `SELECT t.*, s.name AS skill_name
       FROM study_plan_tasks t
       LEFT JOIN skills s ON s.id = t.skill_id
       WHERE t.student_id = $1
       ORDER BY t.planned_date ASC, t.created_at ASC`,
      [studentId]
    );
    return res.rows;
  },

  async createTask(studentId, data) {
    const res = await query(
      `INSERT INTO study_plan_tasks
         (student_id, skill_id, title, subject, planned_date, duration_minutes, status, notes, roadmap_task_key)
       VALUES ($1, $2, $3, $4, $5, $6, 'scheduled', $7, $8)
       RETURNING *`,
      [
        studentId,
        data.skill_id || null,
        data.title,
        data.subject,
        data.planned_date,
        data.duration_minutes || 60,
        data.notes || null,
        data.roadmap_task_key || null,
      ]
    );
    return res.rows[0];
  },

  async updateTask(id, studentId, data) {
    const res = await query(
      `UPDATE study_plan_tasks SET
         status = COALESCE($3, status),
         planned_date = COALESCE($4, planned_date),
         notes = COALESCE($5, notes),
         duration_minutes = COALESCE($6, duration_minutes),
         updated_at = NOW()
       WHERE id = $1 AND student_id = $2
       RETURNING *`,
      [
        id,
        studentId,
        data.status || null,
        data.planned_date || null,
        data.notes !== undefined ? data.notes : null,
        data.duration_minutes || null,
      ]
    );
    return res.rows[0] || null;
  },

  async deleteTask(id, studentId) {
    const res = await query(
      'DELETE FROM study_plan_tasks WHERE id = $1 AND student_id = $2 RETURNING id',
      [id, studentId]
    );
    return res.rows[0] || null;
  },
};

module.exports = PlannerRepository;
