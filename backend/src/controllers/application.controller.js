const ApplicationRepository = require('../repositories/application.repository');
const { successResponse, errorResponse } = require('../utils/response.utils');

const VALID_STAGES = [
  'interested',
  'preparing',
  'applied',
  'online_assessment',
  'technical_interview',
  'hr_interview',
  'offer',
  'rejected',
  'withdrawn',
];

const ApplicationController = {
  async list(req, res, next) {
    try {
      const items = await ApplicationRepository.findByStudentId(req.user.studentProfileId);
      const stageCounts = {};
      VALID_STAGES.forEach((s) => { stageCounts[s] = 0; });
      items.forEach((item) => {
        if (stageCounts[item.stage] !== undefined) stageCounts[item.stage] += 1;
      });
      return successResponse(res, { items, stage_counts: stageCounts });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { company_name, role_title, stage } = req.body;
      if (!company_name || !role_title) {
        return errorResponse(res, 400, 'VALIDATION_ERROR', 'company_name and role_title are required');
      }
      if (stage && !VALID_STAGES.includes(stage)) {
        return errorResponse(res, 400, 'VALIDATION_ERROR', 'Invalid application stage');
      }
      const created = await ApplicationRepository.create(req.user.studentProfileId, req.body);
      return successResponse(res, created, 201);
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      if (req.body.stage && !VALID_STAGES.includes(req.body.stage)) {
        return errorResponse(res, 400, 'VALIDATION_ERROR', 'Invalid application stage');
      }
      const updated = await ApplicationRepository.update(req.params.id, req.user.studentProfileId, req.body);
      if (!updated) return errorResponse(res, 404, 'NOT_FOUND', 'Application not found');
      return successResponse(res, updated);
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await ApplicationRepository.delete(req.params.id, req.user.studentProfileId);
      if (!deleted) return errorResponse(res, 404, 'NOT_FOUND', 'Application not found');
      return successResponse(res, { deleted: true });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ApplicationController;
