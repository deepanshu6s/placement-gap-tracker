const { query } = require('../config/db');

const ApplicationRepository = {
  async findByStudentId(studentId) {
    const res = await query(
      `SELECT ja.*, cr.name AS target_role_name
       FROM job_applications ja
       LEFT JOIN career_roles cr ON cr.id = ja.target_role_id
       WHERE ja.student_id = $1
       ORDER BY COALESCE(ja.interview_date, ja.application_date, ja.created_at::date) ASC, ja.created_at DESC`,
      [studentId]
    );
    return res.rows;
  },

  async create(studentId, data) {
    const res = await query(
      `INSERT INTO job_applications
         (student_id, company_name, role_title, role_category, target_role_id, stage, application_date, interview_date, source, application_url, next_action, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        studentId,
        data.company_name,
        data.role_title,
        data.role_category || null,
        data.target_role_id || null,
        data.stage || 'interested',
        data.application_date || null,
        data.interview_date || null,
        data.source || null,
        data.application_url || null,
        data.next_action || null,
        data.notes || null,
      ]
    );
    return res.rows[0];
  },

  async update(id, studentId, data) {
    const res = await query(
      `UPDATE job_applications SET
         company_name = COALESCE($3, company_name),
         role_title = COALESCE($4, role_title),
         stage = COALESCE($5, stage),
         application_date = COALESCE($6, application_date),
         interview_date = COALESCE($7, interview_date),
         next_action = COALESCE($8, next_action),
         notes = COALESCE($9, notes),
         updated_at = NOW()
       WHERE id = $1 AND student_id = $2
       RETURNING *`,
      [
        id,
        studentId,
        data.company_name || null,
        data.role_title || null,
        data.stage || null,
        data.application_date || null,
        data.interview_date || null,
        data.next_action !== undefined ? data.next_action : null,
        data.notes !== undefined ? data.notes : null,
      ]
    );
    return res.rows[0] || null;
  },

  async delete(id, studentId) {
    const res = await query(
      'DELETE FROM job_applications WHERE id = $1 AND student_id = $2 RETURNING id',
      [id, studentId]
    );
    return res.rows[0] || null;
  },
};

module.exports = ApplicationRepository;
