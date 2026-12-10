const PlannerService = require('../services/planner.service');
const { successResponse, errorResponse } = require('../utils/response.utils');

const PlannerController = {
  async getOverview(req, res, next) {
    try {
      const data = await PlannerService.getPlannerOverview(req.user.studentProfileId);
      return successResponse(res, data);
    } catch (err) {
      next(err);
    }
  },

  async updateTarget(req, res, next) {
    try {
      const hours = Number(req.body.weekly_hours_target);
      if (!Number.isFinite(hours) || hours < 1 || hours > 80) {
        return errorResponse(res, 400, 'VALIDATION_ERROR', 'weekly_hours_target must be between 1 and 80');
      }
      const updated = await PlannerService.setWeeklyTarget(req.user.studentProfileId, hours);
      return successResponse(res, updated);
    } catch (err) {
      next(err);
    }
  },

  async createTask(req, res, next) {
    try {
      const { title, subject, planned_date } = req.body;
      if (!title || !subject || !planned_date) {
        return errorResponse(res, 400, 'VALIDATION_ERROR', 'title, subject, and planned_date are required');
      }
      const created = await PlannerService.createTask(req.user.studentProfileId, req.body);
      return successResponse(res, created, 201);
    } catch (err) {
      next(err);
    }
  },

  async updateTask(req, res, next) {
    try {
      const updated = await PlannerService.updateTask(req.params.id, req.user.studentProfileId, req.body);
      if (!updated) return errorResponse(res, 404, 'NOT_FOUND', 'Study task not found');
      return successResponse(res, updated);
    } catch (err) {
      next(err);
    }
  },

  async deleteTask(req, res, next) {
    try {
      const deleted = await PlannerService.deleteTask(req.params.id, req.user.studentProfileId);
      if (!deleted) return errorResponse(res, 404, 'NOT_FOUND', 'Study task not found');
      return successResponse(res, { deleted: true });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = PlannerController;
