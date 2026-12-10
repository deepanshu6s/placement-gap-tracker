const InterviewRepository = require('../repositories/interview.repository');
const { successResponse, errorResponse } = require('../utils/response.utils');

const InterviewController = {
  async getQuestions(req, res, next) {
    try {
      const rows = await InterviewRepository.getQuestionsWithProgress(req.user.studentProfileId);
      return successResponse(res, rows);
    } catch (err) {
      next(err);
    }
  },

  async updateQuestionProgress(req, res, next) {
    try {
      const row = await InterviewRepository.upsertQuestionProgress(
        req.user.studentProfileId,
        req.params.questionId,
        req.body
      );
      return successResponse(res, row);
    } catch (err) {
      next(err);
    }
  },

  async getMocks(req, res, next) {
    try {
      const rows = await InterviewRepository.getMocks(req.user.studentProfileId);
      return successResponse(res, rows);
    } catch (err) {
      next(err);
    }
  },

  async createMock(req, res, next) {
    try {
      const created = await InterviewRepository.createMock(req.user.studentProfileId, req.body);
      return successResponse(res, created, 201);
    } catch (err) {
      next(err);
    }
  },

  async getStarEntries(req, res, next) {
    try {
      const rows = await InterviewRepository.getStarEntries(req.user.studentProfileId);
      return successResponse(res, rows);
    } catch (err) {
      next(err);
    }
  },

  async saveStarEntry(req, res, next) {
    try {
      if (!req.body.prompt_title) {
        return errorResponse(res, 400, 'VALIDATION_ERROR', 'prompt_title is required');
      }
      const saved = await InterviewRepository.upsertStarEntry(req.user.studentProfileId, req.body);
      return successResponse(res, saved, req.body.id ? 200 : 201);
    } catch (err) {
      next(err);
    }
  },

  async deleteStarEntry(req, res, next) {
    try {
      const deleted = await InterviewRepository.deleteStarEntry(req.params.id, req.user.studentProfileId);
      if (!deleted) return errorResponse(res, 404, 'NOT_FOUND', 'STAR entry not found');
      return successResponse(res, { deleted: true });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = InterviewController;
