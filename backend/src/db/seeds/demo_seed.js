require('dotenv').config();
const bcrypt = require('bcrypt');
const { pool } = require('../../config/db');
const GapService = require('../../services/gap.service');
const ReadinessService = require('../../services/readiness.service');

/**
 * Repeatable, development-only demo student seed (Part 19.5).
 * Reads DEMO_STUDENT_EMAIL and DEMO_STUDENT_PASSWORD from environment.
 * Never runs in production and never overwrites existing real accounts.
 */
async function seedDemoStudent() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to run demo seed in production environment.');
  }

  const email = process.env.DEMO_STUDENT_EMAIL;
  const password = process.env.DEMO_STUDENT_PASSWORD;
  if (!email || !password) {
    throw new Error('Set DEMO_STUDENT_EMAIL and DEMO_STUDENT_PASSWORD in backend/.env before running seed:demo.');
  }

  const client = await pool.connect();
  let studentId;
  let targetRoleId;

  try {
    await client.query('BEGIN');

    // 1. Create or reuse clearly identifiable demo user (never overwrite non-demo users)
    let userRes = await client.query('SELECT id, role FROM users WHERE email = $1', [email]);
    let userId;
    if (userRes.rows.length === 0) {
      const hash = await bcrypt.hash(password, 10);
      const ins = await client.query(
        `INSERT INTO users (email, password_hash, role, is_active)
         VALUES ($1, $2, 'student', true) RETURNING id`,
        [email, hash]
      );
      userId = ins.rows[0].id;
    } else {
      userId = userRes.rows[0].id;
    }

    // 2. Target role: Full-Stack Developer or Software Engineer
    const roleRes = await client.query(
      `SELECT id FROM career_roles WHERE name IN ('Full-Stack Developer', 'Software Engineer') AND is_active = true LIMIT 1`
    );
    targetRoleId = roleRes.rows[0]?.id || null;

    // 3. Upsert demo student profile
    const profRes = await client.query('SELECT id FROM student_profiles WHERE user_id = $1', [userId]);
    if (profRes.rows.length === 0) {
      const pIns = await client.query(
        `INSERT INTO student_profiles
           (user_id, full_name, branch, batch_year, roll_number, cgpa, github_url, target_role_id, profile_completed)
         VALUES ($1, 'Demo Student (PathPilot)', 'CS', 2026, 'DEMO2026', 8.45, 'https://github.com/pathpilot-demo', $2, true)
         RETURNING id`,
        [userId, targetRoleId]
      );
      studentId = pIns.rows[0].id;
    } else {
      studentId = profRes.rows[0].id;
    }

    // 4. Demo resume record (idempotent)
    await client.query(
      `INSERT INTO student_resumes
         (student_id, original_filename, stored_filename, mime_type, file_size_bytes, storage_path, extracted_data, extraction_status, reviewed_at)
       VALUES ($1, 'demo-resume.txt', 'demo-resume.txt', 'text/plain', 512, '', $2::jsonb, 'parsed', NOW())
       ON CONFLICT (student_id) DO NOTHING`,
      [
        studentId,
        JSON.stringify({
          full_name: 'Demo Student (PathPilot)',
          email,
          degree: 'B.Tech',
          branch: 'CS',
          graduation_year: 2026,
          programming_languages: ['JavaScript', 'Python', 'SQL'],
          frameworks: ['React', 'Node.js', 'Express'],
          tools: ['Git', 'Docker', 'PostgreSQL'],
        }),
      ]
    );

    // 5. Role skill baselines, sample score, evidence, study session, and application
    if (targetRoleId) {
      const reqsRes = await client.query(
        `SELECT rsr.skill_id, s.name FROM role_skill_requirements rsr
         JOIN skills s ON s.id = rsr.skill_id
         WHERE rsr.role_id = $1`,
        [targetRoleId]
      );
      const reqSkills = reqsRes.rows;
      for (let i = 0; i < reqSkills.length; i++) {
        const level = i === 0 ? 'intermediate' : i === 1 ? 'beginner' : 'basic';
        await client.query(
          `INSERT INTO student_skill_baselines (student_id, skill_id, role_id, proficiency_level, is_self_reported)
           VALUES ($1, $2, $3, $4, true)
           ON CONFLICT (student_id, skill_id) DO NOTHING`,
          [studentId, reqSkills[i].skill_id, targetRoleId, level]
        );
      }

      if (reqSkills[0]) {
        await client.query(
          `INSERT INTO student_skill_scores (student_id, skill_id, current_score, best_score, attempt_count)
           VALUES ($1, $2, 82, 82, 1)
           ON CONFLICT (student_id, skill_id) DO NOTHING`,
          [studentId, reqSkills[0].skill_id]
        );
      }
      if (reqSkills[1]) {
        await client.query(
          `INSERT INTO student_skill_scores (student_id, skill_id, current_score, best_score, attempt_count)
           VALUES ($1, $2, 42, 42, 1)
           ON CONFLICT (student_id, skill_id) DO NOTHING`,
          [studentId, reqSkills[1].skill_id]
        );
      }

      if (reqSkills[0]) {
        const evDup = await client.query(
          'SELECT id FROM student_evidence WHERE student_id = $1 AND title = $2',
          [studentId, 'PathPilot Demo Capstone API']
        );
        if (evDup.rows.length === 0) {
          await client.query(
            `INSERT INTO student_evidence
               (student_id, skill_id, title, evidence_type, description, url, source_kind)
             VALUES ($1, $2, 'PathPilot Demo Capstone API', 'github_repo', 'RESTful Express + PostgreSQL backend with Zod validation and integration tests.', 'https://github.com/pathpilot-demo/api', 'external_link')`,
            [studentId, reqSkills[0].skill_id]
          );
        }
      }
    }

    const appDup = await client.query(
      'SELECT id FROM job_applications WHERE student_id = $1 AND company_name = $2',
      [studentId, 'Acme Cloud Labs (Demo)']
    );
    if (appDup.rows.length === 0) {
      await client.query(
        `INSERT INTO job_applications
           (student_id, company_name, role_title, target_role_id, stage, application_date, next_action)
         VALUES ($1, 'Acme Cloud Labs (Demo)', 'Software Engineer Intern', $2, 'online_assessment', CURRENT_DATE, 'Practice SQL & DSA timed quiz')`,
        [studentId, targetRoleId]
      );
    }

    await client.query('COMMIT');

    if (studentId && targetRoleId) {
      await GapService.recompute(studentId, targetRoleId);
      await ReadinessService.recompute(studentId, targetRoleId);
    }

    console.log('✅ Demo student data seeded idempotently.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDemoStudent().catch((err) => {
  console.error('❌ Demo seed failed:', err.message);
  process.exit(1);
});
