const EvidenceRepository = require('../repositories/evidence.repository');
const SkillRepository = require('../repositories/skill.repository');
const { EVIDENCE_TYPES } = require('../config/constants');

const VALID_TYPES = EVIDENCE_TYPES;

const VALID_STUDENT_STATUSES = ['submitted', 'under_review', 'accepted', 'needs_improvement'];
const VALID_REVIEW_STATUSES = ['accepted', 'needs_improvement'];

function validateUrl(url) {
  if (!url || typeof url !== 'string' || !url.trim()) return null;
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Only HTTP or HTTPS URLs are permitted');
    }
    return trimmed;
  } catch (err) {
    throw new Error('Invalid URL format. Please provide a valid HTTP or HTTPS link.');
  }
}

const EvidenceService = {
  /**
   * Submit new evidence for a skill.
   */
  async submitEvidence(studentId, { skill_id, title, evidence_type, description, url }) {
    if (!title || !title.trim()) throw new Error('Title is required');
    if (!description || !description.trim()) throw new Error('Description is required');
    if (!VALID_TYPES.includes(evidence_type)) {
      throw new Error(`Invalid evidence type. Expected one of: ${VALID_TYPES.join(', ')}`);
    }

    const skill = await SkillRepository.findById(skill_id);
    if (!skill) throw new Error('Skill not found in catalogue');

    const validatedUrl = validateUrl(url);

    return await EvidenceRepository.create(studentId, {
      skill_id,
      title: title.trim(),
      evidence_type,
      description: description.trim(),
      url: validatedUrl,
    });
  },

  /**
   * Get student's evidence records.
   */
  async getStudentEvidence(studentId, filter = {}) {
    return await EvidenceRepository.findByStudent(studentId, filter);
  },

  /**
   * Update or resubmit evidence after feedback.
   */
  async updateStudentEvidence(studentId, evidenceId, { title, evidence_type, description, url }) {
    const existing = await EvidenceRepository.findById(evidenceId);
    if (!existing) throw new Error('Evidence record not found');
    if (existing.student_id !== studentId) {
      throw new Error('Unauthorized to modify this evidence');
    }

    if (!title || !title.trim()) throw new Error('Title is required');
    if (!description || !description.trim()) throw new Error('Description is required');
    if (evidence_type && !VALID_TYPES.includes(evidence_type)) {
      throw new Error(`Invalid evidence type. Expected one of: ${VALID_TYPES.join(', ')}`);
    }

    const validatedUrl = validateUrl(url);

    const updated = await EvidenceRepository.update(evidenceId, studentId, {
      title: title.trim(),
      evidence_type: evidence_type || existing.evidence_type,
      description: description.trim(),
      url: validatedUrl !== null ? validatedUrl : existing.url,
    });

    return updated;
  },

  /**
   * Delete student evidence.
   */
  async deleteStudentEvidence(studentId, evidenceId) {
    const existing = await EvidenceRepository.findById(evidenceId);
    if (!existing) throw new Error('Evidence record not found');
    if (existing.student_id !== studentId) {
      throw new Error('Unauthorized to delete this evidence');
    }

    return await EvidenceRepository.delete(evidenceId, studentId);
  },

  /**
   * Get evidence statistics for a student.
   */
  async getStudentEvidenceStats(studentId) {
    return await EvidenceRepository.getStudentEvidenceStats(studentId);
  },
};

module.exports = EvidenceService;
