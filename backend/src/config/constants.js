// System-wide constants approved in architecture specification v1.1

module.exports = {
  // Gap Classification Thresholds (Section 8)
  GAP_THRESHOLDS: {
    NONE_MAX: 0,
    SMALL_MAX: 15,
    MEDIUM_MAX: 35,
    CRITICAL_MAX: 100,
  },

  // Priority Score Thresholds (Section 9)
  PRIORITY_SCORE_THRESHOLDS: {
    HIGH_MIN: 150,
    MEDIUM_MIN: 75,
  },

  // Assessment Defaults
  ASSESSMENT_DEFAULTS: {
    TOTAL_QUESTIONS: 10,
    TIME_LIMIT_MINUTES: 15,
    COOLDOWN_HOURS: 24,
    EASY_COUNT: 3,
    MEDIUM_COUNT: 5,
    HARD_COUNT: 2,
  },

  // Recommendations Limits (PHA-10: APPROVED)
  RECOMMENDATIONS: {
    MAX_ACTIVE_PER_ROLE: 10,
  },

  // Canonical Evidence Types (matches DB chk_evidence_type)
  EVIDENCE_TYPES: [
    'github_repo',
    'live_demo',
    'project',
    'certification',
    'course',
    'assignment',
    'written_work',
    'other',
  ],

  // Canonical Baseline Proficiency Scale
  PROFICIENCY_LEVELS: ['not_familiar', 'beginner', 'basic', 'intermediate', 'proficient', 'advanced', 'not_sure'],

  // Error Codes Enum (Section 11)
  ERROR_CODES: {
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    AUTHENTICATION_REQUIRED: 'AUTHENTICATION_REQUIRED',
    INSUFFICIENT_ROLE: 'INSUFFICIENT_ROLE',
    RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
    DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
    COOLDOWN_ACTIVE: 'COOLDOWN_ACTIVE',
    ASSESSMENT_IN_PROGRESS: 'ASSESSMENT_IN_PROGRESS',
    ASSESSMENT_ALREADY_SUBMITTED: 'ASSESSMENT_ALREADY_SUBMITTED',
    ASSESSMENT_TIMED_OUT: 'ASSESSMENT_TIMED_OUT',
    OUT_OF_SCOPE: 'OUT_OF_SCOPE',
    RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
    ROLE_HAS_NO_SKILLS: 'ROLE_HAS_NO_SKILLS',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
  },
};
