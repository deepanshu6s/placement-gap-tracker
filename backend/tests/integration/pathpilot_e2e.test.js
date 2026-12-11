const request = require('supertest');
const app = require('../../src/app');
const { pool } = require('../../src/config/db');

describe('PathPilot End-to-End Integration Suite', () => {
  let student1Token;
  let student1Cookie;
  let student1UserId;
  let student2Token;
  let student2UserId;
  let roles = [];

  beforeAll(async () => {
    const email1 = `pp_e2e_1_${Date.now()}@test.edu`;
    const email2 = `pp_e2e_2_${Date.now()}@test.edu`;
    const password = 'Password123!';

    const r1 = await request(app).post('/api/auth/register').send({ email: email1, password });
    student1UserId = r1.body.data.id;
    const l1 = await request(app).post('/api/auth/login').send({ email: email1, password });
    student1Token = l1.body.data.accessToken;
    student1Cookie = l1.headers['set-cookie'];

    const r2 = await request(app).post('/api/auth/register').send({ email: email2, password });
    student2UserId = r2.body.data.id;
    const l2 = await request(app).post('/api/auth/login').send({ email: email2, password });
    student2Token = l2.body.data.accessToken;

    const rolesRes = await request(app).get('/api/roles');
    roles = rolesRes.body.data;
  });

  afterAll(async () => {
    if (student1UserId || student2UserId) {
      await pool.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [
        [student1UserId, student2UserId].filter(Boolean),
      ]);
    }
    await pool.end();
  });

  it('1. Auth uses httpOnly refresh cookie and supports cookie refresh', async () => {
    expect(Array.isArray(student1Cookie)).toBe(true);
    expect(student1Cookie.some((c) => c.includes('pathpilot_refresh_token=') && c.includes('HttpOnly'))).toBe(true);

    const refRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', student1Cookie)
      .send({});
    expect(refRes.status).toBe(200);
    expect(refRes.body.data.accessToken).toBeTruthy();
    student1Token = refRes.body.data.accessToken;
    student1Cookie = refRes.headers['set-cookie'];
  });

  it('2. Resume upload validates magic bytes, parses text, and saves editable review', async () => {
    const badRes = await request(app)
      .post('/api/students/resume')
      .set('Authorization', `Bearer ${student1Token}`)
      .attach('resume', Buffer.from([0x4d, 0x5a, 0x90, 0x00]), 'fake.pdf');
    expect(badRes.status).toBe(400);

    const goodTxt = Buffer.from(
      'Priya Nair\npriya@college.edu\nB.Tech Computer Science 2026\nSkills: JavaScript, React, Node.js, PostgreSQL, Docker'
    );
    const upRes = await request(app)
      .post('/api/students/resume')
      .set('Authorization', `Bearer ${student1Token}`)
      .attach('resume', goodTxt, 'priya_resume.txt');
    expect(upRes.status).toBe(201);
    expect(upRes.body.data.extracted_data.programming_languages).toContain('JavaScript');
    expect(upRes.body.data.extracted_data.frameworks).toContain('React');

    const revRes = await request(app)
      .put('/api/students/resume/review')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        full_name: 'Priya Nair',
        branch: 'CS',
        graduation_year: 2026,
        programming_languages: ['JavaScript', 'Python'],
      });
    expect(revRes.status).toBe(200);
    expect(revRes.body.data.reviewed_at).not.toBeNull();
  });

  it('3. Role comparison & target role switching preserve profile', async () => {
    expect(roles.length).toBeGreaterThanOrEqual(2);
    const compRes = await request(app).get(`/api/roles/compare?roleA=${roles[0].id}&roleB=${roles[1].id}`);
    expect(compRes.status).toBe(200);
    expect(compRes.body.data).toHaveProperty('overlap_percentage');

    const profRes = await request(app)
      .put('/api/students/me')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        full_name: 'Priya Nair',
        branch: 'CS',
        batch_year: 2026,
        target_role_id: roles[0].id,
      });
    expect(profRes.status).toBe(200);

    const switchRes = await request(app)
      .patch('/api/students/me/target-role')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ target_role_id: roles[1].id });
    expect(switchRes.status).toBe(200);
    expect(switchRes.body.data.target_role_id).toBe(roles[1].id);
    expect(switchRes.body.data.full_name).toBe('Priya Nair');
  });

  it('4. 3-State Skill Gaps, Roadmap metrics, and Career Coach respond cleanly', async () => {
    const gapRes = await request(app)
      .get('/api/skill-gaps/me')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(gapRes.status).toBe(200);
    expect(Array.isArray(gapRes.body.data)).toBe(true);
    if (gapRes.body.data.length > 0) {
      expect(['confirmed_gap', 'needs_more_evidence', 'requirement_met']).toContain(
        gapRes.body.data[0].skill_state
      );
    }

    const roadRes = await request(app)
      .get('/api/students/roadmap')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(roadRes.status).toBe(200);
    if (roadRes.body.data.items.length > 0) {
      expect(roadRes.body.data.items[0]).toHaveProperty('task_metrics');
      expect(roadRes.body.data.items[0]).toHaveProperty('evidence_metrics');
      expect(roadRes.body.data.items[0]).toHaveProperty('action_url');
    }

    const coachRes = await request(app)
      .get('/api/recommendations/coach')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(coachRes.status).toBe(200);
    expect(coachRes.body.data.insight_source).toBe('rule_based_engine');
  });

  it('5. Quiz Center topics, Practice Mode check-answer, and history work end-to-end', async () => {
    const topicsRes = await request(app)
      .get('/api/assessments/topics')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(topicsRes.status).toBe(200);
    expect(topicsRes.body.data.length).toBeGreaterThan(0);

    const skillId = topicsRes.body.data[0].id;
    const startRes = await request(app)
      .post('/api/assessments/start')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ skill_id: skillId, mode: 'practice', question_count: 2 });
    expect(startRes.status).toBe(201);

    const attemptId = startRes.body.data.id;
    const qRes = await request(app)
      .get(`/api/assessments/${attemptId}/questions`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(qRes.status).toBe(200);
    const firstQ = qRes.body.data[0];

    const checkRes = await request(app)
      .post(`/api/assessments/${attemptId}/check-answer`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ question_id: firstQ.id, selected_option_id: firstQ.options[0].id });
    expect(checkRes.status).toBe(200);
    expect(checkRes.body.data).toHaveProperty('is_correct');

    const subRes = await request(app)
      .post(`/api/assessments/${attemptId}/submit`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        answers: qRes.body.data.map((q) => ({
          question_id: q.id,
          selected_option_id: q.options[0].id,
        })),
      });
    expect(subRes.status).toBe(200);

    const histRes = await request(app)
      .get('/api/assessments/history')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(histRes.status).toBe(200);
    expect(histRes.body.data.length).toBeGreaterThanOrEqual(1);
  });

  it('6. DSA Studio, Study Planner, Interview Prep, and Application Tracker persist & enforce ownership', async () => {
    // DSA Studio
    const dsaRes = await request(app)
      .get('/api/dsa/topics')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(dsaRes.status).toBe(200);
    expect(dsaRes.body.data.topics.length).toBeGreaterThanOrEqual(17);
    const firstProb = dsaRes.body.data.topics[0].problems[0];
    const progRes = await request(app)
      .put(`/api/dsa/problems/${firstProb.id}/progress`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ status: 'solved', time_complexity: 'O(N)', space_complexity: 'O(1)', confidence_rating: 5 });
    expect(progRes.status).toBe(200);
    expect(progRes.body.data.status).toBe('solved');

    // Study Planner
    const taskRes = await request(app)
      .post('/api/planner/tasks')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ title: 'Revise Joins', subject: 'SQL', planned_date: '2026-12-12', duration_minutes: 45 });
    expect(taskRes.status).toBe(201);
    const taskId = taskRes.body.data.id;

    // Student 2 cannot modify student 1 task
    await request(app)
      .post('/api/students/me')
      .set('Authorization', `Bearer ${student2Token}`)
      .send({ full_name: 'Student Two', branch: 'IT', batch_year: 2026 });
    const hijackTask = await request(app)
      .patch(`/api/planner/tasks/${taskId}`)
      .set('Authorization', `Bearer ${student2Token}`)
      .send({ status: 'completed' });
    expect(hijackTask.status).toBe(404);

    // Interview Prep & STAR
    const iqRes = await request(app)
      .get('/api/interview-prep/questions')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(iqRes.status).toBe(200);
    expect(iqRes.body.data.length).toBeGreaterThan(0);

    const starRes = await request(app)
      .post('/api/interview-prep/star')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ prompt_title: 'Handled tight deadline', situation: 'S', task: 'T', action: 'A', result: 'R', is_ready: true });
    expect(starRes.status).toBe(201);

    // Application Tracker
    const appRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ company_name: 'PathPilot Test Corp', role_title: 'SDE Intern', stage: 'applied' });
    expect(appRes.status).toBe(201);
    const appId = appRes.body.data.id;

    const hijackApp = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${student2Token}`);
    expect(hijackApp.status).toBe(404);

    // Authenticated Logout
    const outRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${student1Token}`)
      .set('Cookie', student1Cookie)
      .send({});
    expect(outRes.status).toBe(200);
  });
});
