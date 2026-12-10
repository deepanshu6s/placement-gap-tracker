const DsaService = require('../services/dsa.service');
const { successResponse, errorResponse } = require('../utils/response.utils');

const DsaController = {
  async getStudio(req, res, next) {
    try {
      const data = await DsaService.getStudioOverview(req.user.studentProfileId);
      return successResponse(res, data);
    } catch (err) {
      next(err);
    }
  },

  async addProblem(req, res, next) {
    try {
      const { topic_id, title, difficulty, source_url } = req.body;
      if (!topic_id || !title || !['easy', 'medium', 'hard'].includes(difficulty)) {
        return errorResponse(res, 400, 'VALIDATION_ERROR', 'topic_id, title, and valid difficulty (easy/medium/hard) are required');
      }
      const created = await DsaService.addCustomProblem(req.user.studentProfileId, {
        topic_id,
        title: title.trim(),
        difficulty,
        source_url,
      });
      return successResponse(res, created, 201);
    } catch (err) {
      next(err);
    }
  },

  async updateProgress(req, res, next) {
    try {
      const updated = await DsaService.updateProblemProgress(
        req.user.studentProfileId,
        req.params.problemId,
        req.body
      );
      return successResponse(res, updated);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = DsaController;
