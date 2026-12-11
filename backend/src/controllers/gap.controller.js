const GapService = require('../services/gap.service');
const { successResponse, errorResponse } = require('../utils/response.utils');

const GapController = {
  async getMyGaps(req, res, next) {
    try {
      const roleId = req.query.roleId || req.user.targetRoleId;
      if (!roleId) {
        return successResponse(res, []);
      }
      const gaps = await GapService.getStudentGaps(req.user.studentProfileId, roleId);
      return successResponse(res, gaps);
    } catch (err) {
      next(err);
    }
  },

  async recompute(req, res, next) {
    try {
      const roleId = req.body.role_id || req.user.targetRoleId;
      if (!roleId) return errorResponse(res, 400, 'BAD_REQUEST', 'Target role is required');
      const gaps = await GapService.recompute(req.user.studentProfileId, roleId);
      return successResponse(res, gaps);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = GapController;
