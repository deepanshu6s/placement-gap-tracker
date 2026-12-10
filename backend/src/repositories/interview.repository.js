const { query } = require('../config/db');

const InterviewRepository = {
  async getQuestionsWithProgress(studentId) {
    const res = await query(
      `SELECT iq.*,
              COALESCE(sip.is_bookmarked, false) AS is_bookmarked,
              COALESCE(sip.is_practiced, false) AS is_practiced,
              sip.notes AS student_notes
       FROM interview_questions iq
       LEFT JOIN student_interview_progress sip
         ON sip.question_id = iq.id AND sip.student_id = $1
       ORDER BY iq.category ASC, iq.difficulty ASC`,
      [studentId]
    );
    return res.rows;
  },

  async upsertQuestionProgress(studentId, questionId, { is_bookmarked, is_practiced, notes }) {
    const res = await query(
      `INSERT INTO student_interview_progress (student_id, question_id, is_bookmarked, is_practiced, notes, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (student_id, question_id) DO UPDATE SET
         is_bookmarked = COALESCE($3, student_interview_progress.is_bookmarked),
         is_practiced = COALESCE($4, student_interview_progress.is_practiced),
         notes = COALESCE($5, student_interview_progress.notes),
         updated_at = NOW()
       RETURNING *`,
      [studentId, questionId, is_bookmarked ?? false, is_practiced ?? false, notes ?? null]
    );
    return res.rows[0];
  },

  async getMocks(studentId) {
    const res = await query(
      'SELECT * FROM mock_interviews WHERE student_id = $1 ORDER BY interview_date DESC, created_at DESC',
      [studentId]
    );
    return res.rows;
  },

  async createMock(studentId, data) {
    const res = await query(
      `INSERT INTO mock_interviews
         (student_id, interview_date, interview_type, topics_covered, questions_asked, went_well, weak_areas, follow_up_plan, self_rating)
       VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        studentId,
        data.interview_date || new Date().toISOString().slice(0, 10),
        data.interview_type || 'Technical',
        JSON.stringify(data.topics_covered || []),
        data.questions_asked || null,
        data.went_well || null,
        data.weak_areas || null,
        data.follow_up_plan || null,
        data.self_rating || 3,
      ]
    );
    return res.rows[0];
  },

  async getStarEntries(studentId) {
    const res = await query(
      'SELECT * FROM behavioral_star_entries WHERE student_id = $1 ORDER BY updated_at DESC',
      [studentId]
    );
    return res.rows;
  },

  async upsertStarEntry(studentId, data) {
    if (data.id) {
      const res = await query(
        `UPDATE behavioral_star_entries SET
           prompt_title = COALESCE($3, prompt_title),
           situation = COALESCE($4, situation),
           task = COALESCE($5, task),
           action = COALESCE($6, action),
           result = COALESCE($7, result),
           linked_project = COALESCE($8, linked_project),
           is_ready = COALESCE($9, is_ready),
           updated_at = NOW()
         WHERE id = $1 AND student_id = $2
         RETURNING *`,
        [
          data.id,
          studentId,
          data.prompt_title,
          data.situation,
          data.task,
          data.action,
          data.result,
          data.linked_project,
          data.is_ready,
        ]
      );
      return res.rows[0] || null;
    }

    const res = await query(
      `INSERT INTO behavioral_star_entries
         (student_id, prompt_title, category, situation, task, action, result, linked_project, is_ready)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        studentId,
        data.prompt_title,
        data.category || 'star',
        data.situation || '',
        data.task || '',
        data.action || '',
        data.result || '',
        data.linked_project || '',
        Boolean(data.is_ready),
      ]
    );
    return res.rows[0];
  },

  async deleteStarEntry(id, studentId) {
    const res = await query(
      'DELETE FROM behavioral_star_entries WHERE id = $1 AND student_id = $2 RETURNING id',
      [id, studentId]
    );
    return res.rows[0] || null;
  },
};

module.exports = InterviewRepository;
