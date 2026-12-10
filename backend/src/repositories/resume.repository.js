const { query } = require('../config/db');

const ResumeRepository = {
  async findByStudentId(studentId) {
    const result = await query(
      `SELECT id, student_id, original_filename, mime_type, file_size_bytes,
              extracted_data, extraction_status, reviewed_at, created_at, updated_at
       FROM student_resumes
       WHERE student_id = $1`,
      [studentId]
    );
    return result.rows[0] || null;
  },

  async findWithPathByStudentId(studentId) {
    const result = await query(
      'SELECT * FROM student_resumes WHERE student_id = $1',
      [studentId]
    );
    return result.rows[0] || null;
  },

  async upsert(studentId, data) {
    const result = await query(
      `INSERT INTO student_resumes
         (student_id, original_filename, stored_filename, mime_type, file_size_bytes, storage_path, extracted_data, extraction_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
       ON CONFLICT (student_id) DO UPDATE SET
         original_filename = EXCLUDED.original_filename,
         stored_filename = EXCLUDED.stored_filename,
         mime_type = EXCLUDED.mime_type,
         file_size_bytes = EXCLUDED.file_size_bytes,
         storage_path = EXCLUDED.storage_path,
         extracted_data = EXCLUDED.extracted_data,
         extraction_status = EXCLUDED.extraction_status,
         reviewed_at = NULL,
         updated_at = NOW()
       RETURNING id, student_id, original_filename, mime_type, file_size_bytes,
                 extracted_data, extraction_status, reviewed_at, created_at, updated_at`,
      [
        studentId,
        data.original_filename,
        data.stored_filename,
        data.mime_type,
        data.file_size_bytes,
        data.storage_path,
        JSON.stringify(data.extracted_data || {}),
        data.extraction_status,
      ]
    );
    return result.rows[0];
  },

  async saveReview(studentId, extractedData) {
    const result = await query(
      `UPDATE student_resumes
       SET extracted_data = $2::jsonb, reviewed_at = NOW(), updated_at = NOW()
       WHERE student_id = $1
       RETURNING id, student_id, original_filename, mime_type, file_size_bytes,
                 extracted_data, extraction_status, reviewed_at, created_at, updated_at`,
      [studentId, JSON.stringify(extractedData)]
    );
    return result.rows[0] || null;
  },

  async deleteByStudentId(studentId) {
    const result = await query(
      'DELETE FROM student_resumes WHERE student_id = $1 RETURNING storage_path',
      [studentId]
    );
    return result.rows[0] || null;
  },
};

module.exports = ResumeRepository;
