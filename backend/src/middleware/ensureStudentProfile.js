const StudentRepository = require('../repositories/student.repository');
const { errorResponse } = require('../utils/response.utils');

/**
 * Ensures the authenticated student has an initialized student_profiles record
 * and attaches it to req.studentProfile as well as req.user.studentProfileId.
 */
const ensureStudentProfile = async (req, res, next) => {
  try {
    const profile = await StudentRepository.findByUserId(req.user.userId);
    if (!profile) {
      return errorResponse(res, 403, 'FORBIDDEN', 'Student profile required. Please complete onboarding first.');
    }
    req.studentProfile = profile;
    req.user.studentProfileId = profile.id;
    req.user.targetRoleId = profile.target_role_id;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = ensureStudentProfile;
