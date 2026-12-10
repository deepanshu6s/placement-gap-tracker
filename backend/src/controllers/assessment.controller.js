const AssessmentService = require('../services/assessment.service');
const { successResponse, errorResponse } = require('../utils/response.utils');

const AssessmentController = {
  async getTopics(req, res, next) {
    try {
      const topics = await AssessmentService.getTopics(req.user.studentProfileId);
      return successResponse(res, topics);
    } catch (err) {
      next(err);
    }
  },

  async getHistory(req, res, next) {
    try {
      const history = await AssessmentService.getHistory(req.user.studentProfileId);
      return successResponse(res, history);
    } catch (err) {
      next(err);
    }
  },

  async startAttempt(req, res, next) {
    try {
      const { skill_id, mode, difficulty_filter, question_count, time_limit_minutes } = req.body;
      const attempt = await AssessmentService.startAttempt(req.user.studentProfileId, skill_id, {
        mode,
        difficulty_filter,
        question_count,
        time_limit_minutes,
      });
      return successResponse(res, attempt, 201);
    } catch (err) {
      if (
        err.message.includes('Cooldown active') ||
        err.message.includes('Not enough active questions') ||
        err.message.includes('Skill not configured')
      ) {
        return errorResponse(res, 400, 'BAD_REQUEST', err.message);
      }
      next(err);
    }
  },

  async getAttemptQuestions(req, res, next) {
    try {
      const questions = await AssessmentService.getAttemptQuestions(req.params.attemptId, req.user.studentProfileId);
      return successResponse(res, questions);
    } catch (err) {
      if (err.message === 'Attempt not found') return errorResponse(res, 404, 'NOT_FOUND', err.message);
      next(err);
    }
  },

  async checkPracticeAnswer(req, res, next) {
    try {
      const { question_id, selected_option_id } = req.body;
      const result = await AssessmentService.checkPracticeAnswer(
        req.params.attemptId,
        req.user.studentProfileId,
        question_id,
        selected_option_id
      );
      return successResponse(res, result);
    } catch (err) {
      if (err.message === 'Attempt not found') return errorResponse(res, 404, 'NOT_FOUND', err.message);
      if (
        err.message.includes('Practice Mode') ||
        err.message.includes('Invalid option') ||
        err.message.includes('does not belong')
      ) {
        return errorResponse(res, 400, 'BAD_REQUEST', err.message);
      }
      next(err);
    }
  },

  async submitAttempt(req, res, next) {
    try {
      const { answers } = req.body;
      const result = await AssessmentService.submitAttempt(req.params.attemptId, req.user.studentProfileId, answers);
      return successResponse(res, result);
    } catch (err) {
      if (err.message === 'Attempt not found') return errorResponse(res, 404, 'NOT_FOUND', err.message);
      if (
        err.message.includes('Attempt already completed') ||
        err.message.includes('Invalid option') ||
        err.message.includes('time limit exceeded') ||
        err.message.includes('Duplicate question') ||
        err.message.includes('does not belong')
      ) {
        return errorResponse(res, 400, 'BAD_REQUEST', err.message);
      }
      next(err);
    }
  },

  async getAttemptResult(req, res, next) {
    try {
      const result = await AssessmentService.getAttemptResult(req.params.attemptId, req.user.studentProfileId);
      if (!result) return errorResponse(res, 404, 'NOT_FOUND', 'Result not found');
      return successResponse(res, result);
    } catch (err) {
      if (err.message === 'Attempt not found') return errorResponse(res, 404, 'NOT_FOUND', err.message);
      next(err);
    }
  },

  async getAttemptReview(req, res, next) {
    try {
      const review = await AssessmentService.getAttemptReview(req.params.attemptId, req.user.studentProfileId);
      if (!review) return errorResponse(res, 404, 'NOT_FOUND', 'Review not found');
      return successResponse(res, review);
    } catch (err) {
      if (err.message === 'Attempt not found') return errorResponse(res, 404, 'NOT_FOUND', err.message);
      if (err.message.includes('still in progress')) return errorResponse(res, 400, 'BAD_REQUEST', err.message);
      next(err);
    }
  }
};

module.exports = AssessmentController;
