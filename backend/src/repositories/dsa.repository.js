const { query } = require('../config/db');

const DsaRepository = {
  async getTopicsWithProgress(studentId) {
    const topicsRes = await query(
      'SELECT * FROM dsa_topics ORDER BY display_order ASC, name ASC'
    );
    const problemsRes = await query(
      `SELECT p.*,
              COALESCE(sp.status, 'unsolved') AS status,
              sp.attempt_date,
              sp.approach_notes,
              sp.time_complexity,
              sp.space_complexity,
              sp.confidence_rating,
              COALESCE(sp.needs_revision, false) AS needs_revision
       FROM dsa_problems p
       LEFT JOIN student_dsa_progress sp
         ON sp.problem_id = p.id AND sp.student_id = $1
       WHERE p.is_curated = true OR p.student_id = $1
       ORDER BY p.created_at ASC`,
      [studentId]
    );

    const byTopic = new Map();
    for (const p of problemsRes.rows) {
      if (!byTopic.has(p.topic_id)) byTopic.set(p.topic_id, []);
      byTopic.get(p.topic_id).push(p);
    }

    return topicsRes.rows.map((t) => {
      const probs = byTopic.get(t.id) || [];
      return {
        ...t,
        problems: probs,
        solved_count: probs.filter((p) => p.status === 'solved').length,
        revision_count: probs.filter((p) => p.needs_revision).length,
      };
    });
  },

  async createProblem(studentId, { topic_id, title, difficulty, source_url }) {
    const res = await query(
      `INSERT INTO dsa_problems (topic_id, title, difficulty, source_url, is_curated, student_id)
       VALUES ($1, $2, $3, $4, false, $5)
       RETURNING *`,
      [topic_id, title, difficulty, source_url || null, studentId]
    );
    return res.rows[0];
  },

  async upsertProgress(studentId, problemId, data) {
    const res = await query(
      `INSERT INTO student_dsa_progress
         (student_id, problem_id, status, attempt_date, approach_notes, time_complexity, space_complexity, confidence_rating, needs_revision, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
       ON CONFLICT (student_id, problem_id) DO UPDATE SET
         status = EXCLUDED.status,
         attempt_date = COALESCE(EXCLUDED.attempt_date, student_dsa_progress.attempt_date),
         approach_notes = COALESCE(EXCLUDED.approach_notes, student_dsa_progress.approach_notes),
         time_complexity = COALESCE(EXCLUDED.time_complexity, student_dsa_progress.time_complexity),
         space_complexity = COALESCE(EXCLUDED.space_complexity, student_dsa_progress.space_complexity),
         confidence_rating = COALESCE(EXCLUDED.confidence_rating, student_dsa_progress.confidence_rating),
         needs_revision = EXCLUDED.needs_revision,
         updated_at = NOW()
       RETURNING *`,
      [
        studentId,
        problemId,
        data.status || 'unsolved',
        data.attempt_date || new Date().toISOString().slice(0, 10),
        data.approach_notes ?? null,
        data.time_complexity ?? null,
        data.space_complexity ?? null,
        data.confidence_rating ?? null,
        Boolean(data.needs_revision),
      ]
    );
    return res.rows[0];
  },
};

module.exports = DsaRepository;
