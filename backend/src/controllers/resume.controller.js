const StudentRepository = require('../repositories/student.repository');
const ResumeService = require('../services/resume.service');
const { successResponse, errorResponse } = require('../utils/response.utils');

const ResumeController = {
  async getMyResume(req, res, next) {
    try {
      const profile = await StudentRepository.findByUserId(req.user.userId);
      if (!profile) return errorResponse(res, 404, 'RESOURCE_NOT_FOUND', 'Student profile not found');
      const resume = await ResumeService.getMyResume(profile.id);
      return successResponse(res, resume);
    } catch (err) {
      next(err);
    }
  },

  async uploadResume(req, res, next) {
    try {
      let profile = await StudentRepository.findByUserId(req.user.userId);
      if (!profile) {
        // Initialize a minimal student profile shell if uploading before step 2
        profile = await StudentRepository.create({
          user_id: req.user.userId,
          full_name: 'Student',
          branch: 'CS',
          batch_year: new Date().getFullYear() + 1,
        });
      }
      const resume = await ResumeService.uploadResume(profile.id, req.file);
      return successResponse(res, resume, 201);
    } catch (err) {
      if (err.statusCode === 400) {
        return errorResponse(res, 400, 'VALIDATION_ERROR', err.message);
      }
      next(err);
    }
  },

  async reviewResume(req, res, next) {
    try {
      let profile = await StudentRepository.findByUserId(req.user.userId);
      if (!profile) {
        profile = await StudentRepository.create({
          user_id: req.user.userId,
          full_name: req.body.full_name || 'Student',
          branch: req.body.branch || 'CS',
          batch_year: req.body.graduation_year || new Date().getFullYear() + 1,
        });
      }
      const resume = await ResumeService.reviewResume(profile.id, req.body);
      return successResponse(res, resume);
    } catch (err) {
      next(err);
    }
  },

  async deleteResume(req, res, next) {
    try {
      const profile = await StudentRepository.findByUserId(req.user.userId);
      if (!profile) return errorResponse(res, 404, 'RESOURCE_NOT_FOUND', 'Student profile not found');
      const result = await ResumeService.deleteMyResume(profile.id);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ResumeController;
