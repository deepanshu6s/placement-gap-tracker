const { pool, query } = require('../config/db');
const AssessmentRepository = require('../repositories/assessment.repository');
const GapRepository = require('../repositories/gap.repository');
const GapService = require('./gap.service');
const ReadinessService = require('./readiness.service');
const StudentRepository = require('../repositories/student.repository');

const AssessmentService = {
  async getTopics(studentId) {
    return AssessmentRepository.getAssessmentTopics(studentId);
  },

  async getHistory(studentId) {
    return AssessmentRepository.getAttemptHistory(studentId);
  },

  async startAttempt(studentId, skillId, options = {}) {
    const mode = options.mode || 'diagnostic';
    const difficultyFilter = options.difficulty_filter || 'all';

    // 1. Check for active attempt
    const active = await AssessmentRepository.findActiveAttempt(studentId, skillId);
    if (active) {
      const limitMins = active.time_limit_minutes || 15;
      const elapsed = Date.now() - new Date(active.started_at).getTime();
      if (active.mode !== 'practice' && elapsed > limitMins * 60 * 1000 + 60000) {
        await AssessmentRepository.timeoutAttempt(active.id);
      } else {
        return active;
      }
    }

    const config = await AssessmentRepository.getAssessmentConfig(skillId);
    if (!config && mode === 'diagnostic') {
      throw new Error('Skill not configured for assessments');
    }

    // 2. Cooldown applies only to diagnostic mode
    if (mode === 'diagnostic' && config) {
      const lastAttempt = await AssessmentRepository.findLastCompletedAttempt(studentId, skillId);
      if (lastAttempt && lastAttempt.mode === 'diagnostic') {
        const cooldownMs = config.cooldown_hours * 60 * 60 * 1000;
        const timeSince = Date.now() - new Date(lastAttempt.submitted_at).getTime();
        if (timeSince < cooldownMs) {
          throw new Error(`Cooldown active. Try again in ${Math.ceil((cooldownMs - timeSince) / 3600000)} hours`);
        }
      }
    }

    // 3. Select Questions based on mode
    let questions = [];
    const targetCount = options.question_count || (config ? config.total_questions : 5);
    if (mode === 'diagnostic' && config && difficultyFilter === 'all' && !options.question_count) {
      questions = await AssessmentRepository.selectQuestionsByDifficulty(
        skillId,
        config.easy_count,
        config.medium_count,
        config.hard_count
      );
      if (questions.length < config.total_questions) {
        throw new Error('Not enough active questions available for this skill config');
      }
    } else {
      questions = await AssessmentRepository.selectQuestionsFlexible(skillId, {
        difficultyFilter,
        limit: targetCount,
        weakOnlyStudentId: mode === 'weak_topic' ? studentId : null,
      });
      if (questions.length === 0) {
        throw new Error('Not enough active questions available for this skill config');
      }
    }

    const timeLimitMinutes =
      mode === 'practice' ? 180 : options.time_limit_minutes || (config ? config.time_limit_minutes : 15);

    // 4. Create Attempt in Tx
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const attempt = await AssessmentRepository.createAttempt(client, {
        student_id: studentId,
        skill_id: skillId,
        questions_served: questions.length,
        mode,
        time_limit_minutes: timeLimitMinutes,
        difficulty_filter: difficultyFilter,
      });
      await AssessmentRepository.createAttemptQuestions(client, attempt.id, questions);
      await client.query('COMMIT');
      return attempt;
    } catch (err) {
      await client.query('ROLLBACK');
      if (err.code === '23505') {
        const existingActive = await AssessmentRepository.findActiveAttempt(studentId, skillId);
        if (existingActive) return existingActive;
      }
      throw err;
    } finally {
      client.release();
    }
  },

  async getAttemptQuestions(attemptId, studentId) {
    const attempt = await AssessmentRepository.findAttemptById(attemptId);
    if (!attempt || attempt.student_id !== studentId) {
      throw new Error('Attempt not found');
    }
    const questions = await AssessmentRepository.getQuestionsForAttempt(attemptId);
    return questions;
  },

  async checkPracticeAnswer(attemptId, studentId, questionId, selectedOptionId) {
    const attempt = await AssessmentRepository.findAttemptById(attemptId);
    if (!attempt || attempt.student_id !== studentId) {
      throw new Error('Attempt not found');
    }
    if (attempt.mode !== 'practice') {
      throw new Error('Immediate answer checking is only available in Practice Mode');
    }
    const allowedIds = new Set(await AssessmentRepository.getAttemptQuestionIds(attempt.id));
    if (!allowedIds.has(questionId)) {
      throw new Error('Question does not belong to this attempt');
    }
    const valid = await AssessmentRepository.verifyOptionOwnership(questionId, selectedOptionId);
    if (!valid) {
      throw new Error(`Invalid option for question ${questionId}`);
    }

    const res = await query(
      `SELECT q.explanation, q.concept_tested,
              sel.is_correct,
              corr.id AS correct_option_id,
              corr.option_text AS correct_option_text
       FROM questions q
       JOIN question_options sel ON sel.id = $2
       LEFT JOIN question_options corr ON corr.question_id = q.id AND corr.is_correct = true
       WHERE q.id = $1`,
      [questionId, selectedOptionId]
    );
    return res.rows[0] || null;
  },

  async submitAttempt(attemptId, studentId, studentAnswers) {
    const attempt = await AssessmentRepository.findAttemptById(attemptId);
    if (!attempt || attempt.student_id !== studentId) {
      throw new Error('Attempt not found');
    }
    if (attempt.status !== 'in_progress') {
      throw new Error('Attempt already completed or timed out');
    }

    // Authoritative server-side timer verification for non-practice modes
    if (attempt.mode !== 'practice') {
      const timeLimitMs = (attempt.time_limit_minutes || 15) * 60 * 1000;
      const elapsedMs = Date.now() - new Date(attempt.started_at).getTime();
      if (elapsedMs > timeLimitMs + 60000) {
        await AssessmentRepository.timeoutAttempt(attempt.id);
        throw new Error('Assessment time limit exceeded');
      }
    }

    // Verify question ownership and prevent duplicate question IDs
    const allowedQuestionIds = new Set(await AssessmentRepository.getAttemptQuestionIds(attempt.id));
    const seenQuestionIds = new Set();

    const processedAnswers = [];
    let correctCount = 0;

    for (const ans of studentAnswers) {
      if (seenQuestionIds.has(ans.question_id)) {
        throw new Error(`Duplicate question submission for ${ans.question_id}`);
      }
      if (!allowedQuestionIds.has(ans.question_id)) {
        throw new Error(`Question ${ans.question_id} does not belong to this attempt`);
      }
      seenQuestionIds.add(ans.question_id);

      if (ans.selected_option_id) {
        const valid = await AssessmentRepository.verifyOptionOwnership(ans.question_id, ans.selected_option_id);
        if (!valid) throw new Error(`Invalid option for question ${ans.question_id}`);

        const option = await AssessmentRepository.getOptionCorrectness(ans.selected_option_id);
        const isCorrect = option ? option.is_correct : false;
        if (isCorrect) correctCount++;

        processedAnswers.push({
          question_id: ans.question_id,
          selected_option_id: ans.selected_option_id,
          is_correct: isCorrect,
        });
      } else {
        processedAnswers.push({
          question_id: ans.question_id,
          selected_option_id: null,
          is_correct: false,
        });
      }
    }

    const rawScore = correctCount;
    const skillScore =
      attempt.questions_served > 0 ? Math.round((correctCount / attempt.questions_served) * 100) : 0;

    const client = await pool.connect();
    let completedAttempt;
    try {
      await client.query('BEGIN');
      completedAttempt = await AssessmentRepository.submitAttempt(client, attempt.id, {
        answers: processedAnswers,
        rawScore,
        skillScore,
      });

      // Diagnostic & Timed assessments contribute to verified skill scores
      if (attempt.mode === 'diagnostic' || attempt.mode === 'timed') {
        await GapRepository.upsertSkillScore(client, studentId, attempt.skill_id, skillScore);
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    if (attempt.mode === 'diagnostic' || attempt.mode === 'timed') {
      const profile = await StudentRepository.findById(studentId);
      if (profile && profile.target_role_id) {
        try {
          await GapService.recompute(studentId, profile.target_role_id);
          await ReadinessService.recompute(studentId, profile.target_role_id);
        } catch (err) {
          console.error('Post-assessment recompute failed:', err);
        }
      }
    }

    return completedAttempt;
  },

  async getAttemptResult(attemptId, studentId) {
    const attempt = await AssessmentRepository.getAttemptResult(attemptId);
    if (!attempt || attempt.student_id !== studentId) {
      throw new Error('Attempt not found');
    }
    return attempt;
  },

  async getAttemptReview(attemptId, studentId) {
    const attempt = await AssessmentRepository.findAttemptById(attemptId);
    if (!attempt || attempt.student_id !== studentId) {
      throw new Error('Attempt not found');
    }
    if (attempt.status === 'in_progress') {
      throw new Error('Assessment is still in progress. Submit first to view explanations.');
    }
    const review = await AssessmentRepository.getAttemptReview(attemptId);
    if (!review) return null;

    // Build difficulty-wise & topic-wise performance analytics
    const diffMap = new Map();
    const topicMap = new Map();
    let unansweredCount = 0;

    for (const q of review.questions) {
      if (!q.selected_option_id) unansweredCount++;

      const diff = q.difficulty || 'medium';
      if (!diffMap.has(diff)) diffMap.set(diff, { difficulty: diff, total: 0, correct: 0 });
      const dEntry = diffMap.get(diff);
      dEntry.total += 1;
      if (q.is_correct) dEntry.correct += 1;

      const topic = q.concept_tested || 'Core Concepts';
      if (!topicMap.has(topic)) topicMap.set(topic, { topic, total: 0, correct: 0 });
      const tEntry = topicMap.get(topic);
      tEntry.total += 1;
      if (q.is_correct) tEntry.correct += 1;
    }

    const difficulty_breakdown = Array.from(diffMap.values()).map((d) => ({
      ...d,
      accuracy: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
    }));

    const topic_breakdown = Array.from(topicMap.values()).map((t) => ({
      ...t,
      accuracy: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
    }));

    const weakTopics = topic_breakdown.filter((t) => t.accuracy < 70).map((t) => t.topic);

    return {
      ...review,
      analytics: {
        unanswered_count: unansweredCount,
        difficulty_breakdown,
        topic_breakdown,
        suggested_next_practice:
          weakTopics.length > 0
            ? `Focus on ${weakTopics.slice(0, 2).join(', ')} via Weak Topic Practice or the Skill Workspace.`
            : 'Great accuracy! Link a practical project in your Evidence Portfolio to reinforce this skill.',
      },
    };
  },
};

module.exports = AssessmentService;
