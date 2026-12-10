/**
 * Forward Migration: PathPilot Platform Tables & Extensions
 * Adds:
 * 1. student_resumes (resume-first onboarding & protected storage metadata)
 * 2. career_roles.metadata (rich role metadata JSONB)
 * 3. student_skill_baselines.chk_proficiency_level (5-level + legacy scale)
 * 4. assessment_attempts mode/timer/filter columns
 * 5. dsa_topics, dsa_problems, student_dsa_progress (DSA Practice Studio)
 * 6. study_targets, study_plan_tasks (Study Planner)
 * 7. student_evidence extensions (completion_date, attachment, source_kind, roadmap_task_key, student_notes, role_id)
 * 8. student_task_progress.time_spent_minutes
 * 9. interview_questions, student_interview_progress, mock_interviews, behavioral_star_entries
 * 10. job_applications (Application & Placement Tracker)
 */

/* eslint-disable camelcase */
exports.up = (pgm) => {
  // 1. student_resumes
  pgm.createTable('student_resumes', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    student_id: { type: 'uuid', notNull: true, unique: true, references: '"student_profiles"', onDelete: 'CASCADE' },
    original_filename: { type: 'varchar(255)', notNull: true },
    stored_filename: { type: 'varchar(255)', notNull: true },
    mime_type: { type: 'varchar(100)', notNull: true },
    file_size_bytes: { type: 'integer', notNull: true },
    storage_path: { type: 'text', notNull: true },
    extracted_data: { type: 'jsonb', notNull: true, default: pgm.func("'{}'::jsonb") },
    extraction_status: { type: 'varchar(30)', notNull: true, default: 'parsed' },
    reviewed_at: { type: 'timestamptz' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
  });
  pgm.addConstraint(
    'student_resumes',
    'chk_resume_extraction_status',
    "CHECK (extraction_status IN ('parsed', 'manual_fallback', 'failed'))"
  );

  // 2. career_roles metadata
  pgm.addColumn('career_roles', {
    metadata: { type: 'jsonb', notNull: true, default: pgm.func("'{}'::jsonb") },
  });

  // 3. student_skill_baselines expanded scale
  pgm.dropConstraint('student_skill_baselines', 'chk_proficiency_level', { ifExists: true });
  pgm.addConstraint(
    'student_skill_baselines',
    'chk_proficiency_level',
    "CHECK (proficiency_level IN ('not_familiar', 'beginner', 'basic', 'intermediate', 'proficient', 'advanced', 'not_sure'))"
  );

  // 4. assessment_attempts extensions
  pgm.addColumn('assessment_attempts', {
    mode: { type: 'varchar(30)', notNull: true, default: 'diagnostic' },
    time_limit_minutes: { type: 'integer', notNull: true, default: 15 },
    time_spent_seconds: { type: 'integer' },
    category_filter: { type: 'varchar(100)' },
    difficulty_filter: { type: 'varchar(30)' },
  });
  pgm.addConstraint(
    'assessment_attempts',
    'chk_attempt_mode',
    "CHECK (mode IN ('practice', 'timed', 'diagnostic', 'weak_topic'))"
  );

  // 5. DSA Practice Studio
  pgm.createTable('dsa_topics', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    slug: { type: 'varchar(100)', notNull: true, unique: true },
    name: { type: 'varchar(150)', notNull: true },
    description: { type: 'text', notNull: true },
    difficulty: { type: 'varchar(30)', notNull: true, default: 'medium' },
    prerequisites: { type: 'jsonb', notNull: true, default: pgm.func("'[]'::jsonb") },
    learning_checklist: { type: 'jsonb', notNull: true, default: pgm.func("'[]'::jsonb") },
    display_order: { type: 'integer', notNull: true, default: 0 },
  });

  pgm.createTable('dsa_problems', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    topic_id: { type: 'uuid', notNull: true, references: '"dsa_topics"', onDelete: 'CASCADE' },
    title: { type: 'varchar(255)', notNull: true },
    difficulty: { type: 'varchar(20)', notNull: true },
    source_url: { type: 'text' },
    is_curated: { type: 'boolean', notNull: true, default: true },
    student_id: { type: 'uuid', references: '"student_profiles"', onDelete: 'CASCADE' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
  });
  pgm.addConstraint('dsa_problems', 'chk_dsa_problem_difficulty', "CHECK (difficulty IN ('easy', 'medium', 'hard'))");
  pgm.createIndex('dsa_problems', 'topic_id', { name: 'idx_dsa_problems_topic' });

  pgm.createTable('student_dsa_progress', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    student_id: { type: 'uuid', notNull: true, references: '"student_profiles"', onDelete: 'CASCADE' },
    problem_id: { type: 'uuid', notNull: true, references: '"dsa_problems"', onDelete: 'CASCADE' },
    status: { type: 'varchar(30)', notNull: true, default: 'unsolved' },
    attempt_date: { type: 'date' },
    approach_notes: { type: 'text' },
    time_complexity: { type: 'varchar(50)' },
    space_complexity: { type: 'varchar(50)' },
    confidence_rating: { type: 'integer' },
    needs_revision: { type: 'boolean', notNull: true, default: false },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
  });
  pgm.addConstraint('student_dsa_progress', 'uq_student_dsa_problem', 'UNIQUE (student_id, problem_id)');
  pgm.addConstraint('student_dsa_progress', 'chk_dsa_status', "CHECK (status IN ('unsolved', 'attempted', 'solved'))");
  pgm.addConstraint('student_dsa_progress', 'chk_dsa_confidence', 'CHECK (confidence_rating IS NULL OR (confidence_rating BETWEEN 1 AND 5))');
  pgm.createIndex('student_dsa_progress', 'student_id', { name: 'idx_student_dsa_student' });

  // 6. Study Planner
  pgm.createTable('study_targets', {
    student_id: { type: 'uuid', primaryKey: true, references: '"student_profiles"', onDelete: 'CASCADE' },
    weekly_hours_target: { type: 'numeric(4,1)', notNull: true, default: 12.0 },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
  });

  pgm.createTable('study_plan_tasks', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    student_id: { type: 'uuid', notNull: true, references: '"student_profiles"', onDelete: 'CASCADE' },
    skill_id: { type: 'uuid', references: '"skills"', onDelete: 'SET NULL' },
    title: { type: 'varchar(255)', notNull: true },
    subject: { type: 'varchar(100)', notNull: true },
    planned_date: { type: 'date', notNull: true },
    duration_minutes: { type: 'integer', notNull: true, default: 60 },
    status: { type: 'varchar(30)', notNull: true, default: 'scheduled' },
    notes: { type: 'text' },
    roadmap_task_key: { type: 'varchar(100)' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
  });
  pgm.addConstraint('study_plan_tasks', 'chk_study_plan_status', "CHECK (status IN ('scheduled', 'completed', 'missed', 'rescheduled'))");
  pgm.createIndex('study_plan_tasks', ['student_id', 'planned_date'], { name: 'idx_study_plan_student_date' });

  // 7. student_evidence extensions
  pgm.addColumn('student_evidence', {
    role_id: { type: 'uuid', references: '"career_roles"', onDelete: 'SET NULL' },
    completion_date: { type: 'date' },
    attachment_filename: { type: 'varchar(255)' },
    attachment_path: { type: 'text' },
    source_kind: { type: 'varchar(30)', notNull: true, default: 'self_reported' },
    roadmap_task_key: { type: 'varchar(100)' },
    student_notes: { type: 'text' },
  });
  pgm.addConstraint('student_evidence', 'chk_evidence_source_kind', "CHECK (source_kind IN ('self_reported', 'uploaded_file', 'external_link'))");

  // 8. student_task_progress time_spent_minutes
  pgm.addColumn('student_task_progress', {
    time_spent_minutes: { type: 'integer', notNull: true, default: 0 },
  });

  // 9. Technical Interview Prep
  pgm.createTable('interview_questions', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    topic: { type: 'varchar(100)', notNull: true },
    category: { type: 'varchar(100)', notNull: true },
    role_relevance: { type: 'jsonb', notNull: true, default: pgm.func("'[]'::jsonb") },
    difficulty: { type: 'varchar(20)', notNull: true, default: 'medium' },
    question_text: { type: 'text', notNull: true },
    answer_guide: { type: 'text', notNull: true },
    common_mistakes: { type: 'text' },
    follow_ups: { type: 'jsonb', notNull: true, default: pgm.func("'[]'::jsonb") },
    skill_id: { type: 'uuid', references: '"skills"', onDelete: 'SET NULL' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
  });
  pgm.addConstraint('interview_questions', 'chk_interview_q_difficulty', "CHECK (difficulty IN ('easy', 'medium', 'hard'))");

  pgm.createTable('student_interview_progress', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    student_id: { type: 'uuid', notNull: true, references: '"student_profiles"', onDelete: 'CASCADE' },
    question_id: { type: 'uuid', notNull: true, references: '"interview_questions"', onDelete: 'CASCADE' },
    is_bookmarked: { type: 'boolean', notNull: true, default: false },
    is_practiced: { type: 'boolean', notNull: true, default: false },
    notes: { type: 'text' },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
  });
  pgm.addConstraint('student_interview_progress', 'uq_student_interview_q', 'UNIQUE (student_id, question_id)');

  pgm.createTable('mock_interviews', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    student_id: { type: 'uuid', notNull: true, references: '"student_profiles"', onDelete: 'CASCADE' },
    interview_date: { type: 'date', notNull: true, default: pgm.func('CURRENT_DATE') },
    interview_type: { type: 'varchar(50)', notNull: true },
    topics_covered: { type: 'jsonb', notNull: true, default: pgm.func("'[]'::jsonb") },
    questions_asked: { type: 'text' },
    went_well: { type: 'text' },
    weak_areas: { type: 'text' },
    follow_up_plan: { type: 'text' },
    self_rating: { type: 'integer', notNull: true, default: 3 },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
  });
  pgm.addConstraint('mock_interviews', 'chk_mock_self_rating', 'CHECK (self_rating BETWEEN 1 AND 5)');
  pgm.createIndex('mock_interviews', 'student_id', { name: 'idx_mock_interviews_student' });

  pgm.createTable('behavioral_star_entries', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    student_id: { type: 'uuid', notNull: true, references: '"student_profiles"', onDelete: 'CASCADE' },
    prompt_title: { type: 'varchar(255)', notNull: true },
    category: { type: 'varchar(50)', notNull: true, default: 'star' },
    situation: { type: 'text' },
    task: { type: 'text' },
    action: { type: 'text' },
    result: { type: 'text' },
    linked_project: { type: 'varchar(255)' },
    is_ready: { type: 'boolean', notNull: true, default: false },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
  });
  pgm.createIndex('behavioral_star_entries', 'student_id', { name: 'idx_behavioral_star_student' });

  // 10. Application & Placement Tracker
  pgm.createTable('job_applications', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    student_id: { type: 'uuid', notNull: true, references: '"student_profiles"', onDelete: 'CASCADE' },
    company_name: { type: 'varchar(150)', notNull: true },
    role_title: { type: 'varchar(150)', notNull: true },
    role_category: { type: 'varchar(100)' },
    target_role_id: { type: 'uuid', references: '"career_roles"', onDelete: 'SET NULL' },
    stage: { type: 'varchar(40)', notNull: true, default: 'interested' },
    application_date: { type: 'date' },
    interview_date: { type: 'date' },
    source: { type: 'varchar(100)' },
    application_url: { type: 'text' },
    next_action: { type: 'varchar(255)' },
    notes: { type: 'text' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('NOW()') },
  });
  pgm.addConstraint(
    'job_applications',
    'chk_application_stage',
    "CHECK (stage IN ('interested', 'preparing', 'applied', 'online_assessment', 'technical_interview', 'hr_interview', 'offer', 'rejected', 'withdrawn'))"
  );
  pgm.createIndex('job_applications', 'student_id', { name: 'idx_job_applications_student' });
};

exports.down = (pgm) => {
  pgm.dropTable('job_applications', { ifExists: true, cascade: true });
  pgm.dropTable('behavioral_star_entries', { ifExists: true, cascade: true });
  pgm.dropTable('mock_interviews', { ifExists: true, cascade: true });
  pgm.dropTable('student_interview_progress', { ifExists: true, cascade: true });
  pgm.dropTable('interview_questions', { ifExists: true, cascade: true });
  pgm.dropColumn('student_task_progress', ['time_spent_minutes'], { ifExists: true });
  pgm.dropConstraint('student_evidence', 'chk_evidence_source_kind', { ifExists: true });
  pgm.dropColumn('student_evidence', ['role_id', 'completion_date', 'attachment_filename', 'attachment_path', 'source_kind', 'roadmap_task_key', 'student_notes'], { ifExists: true });
  pgm.dropTable('study_plan_tasks', { ifExists: true, cascade: true });
  pgm.dropTable('study_targets', { ifExists: true, cascade: true });
  pgm.dropTable('student_dsa_progress', { ifExists: true, cascade: true });
  pgm.dropTable('dsa_problems', { ifExists: true, cascade: true });
  pgm.dropTable('dsa_topics', { ifExists: true, cascade: true });
  pgm.dropConstraint('assessment_attempts', 'chk_attempt_mode', { ifExists: true });
  pgm.dropColumn('assessment_attempts', ['mode', 'time_limit_minutes', 'time_spent_seconds', 'category_filter', 'difficulty_filter'], { ifExists: true });
  pgm.dropConstraint('student_skill_baselines', 'chk_proficiency_level', { ifExists: true });
  pgm.addConstraint('student_skill_baselines', 'chk_proficiency_level', "CHECK (proficiency_level IN ('beginner', 'intermediate', 'proficient', 'not_sure'))");
  pgm.dropColumn('career_roles', ['metadata'], { ifExists: true });
  pgm.dropTable('student_resumes', { ifExists: true, cascade: true });
};
