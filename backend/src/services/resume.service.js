const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ResumeRepository = require('../repositories/resume.repository');
const {
  detectFileTypeByMagicBytes,
  extractTextFromBuffer,
  parseResumeText,
} = require('../utils/resumeParser.utils');

const RESUME_STORAGE_DIR = path.resolve(__dirname, '../../storage/resumes');

function ensureStorageDir() {
  if (!fs.existsSync(RESUME_STORAGE_DIR)) {
    fs.mkdirSync(RESUME_STORAGE_DIR, { recursive: true });
  }
}

function safeUnlink(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // ignore cleanup error
  }
}

const ResumeService = {
  async getMyResume(studentId) {
    return ResumeRepository.findByStudentId(studentId);
  },

  async uploadResume(studentId, file) {
    if (!file || !file.buffer) {
      const err = new Error('Please attach a PDF, DOCX, or TXT resume file.');
      err.statusCode = 400;
      throw err;
    }

    const detected = detectFileTypeByMagicBytes(file.buffer, file.originalname);
    if (!detected) {
      const err = new Error('Unsupported or invalid file signature. Please upload a valid PDF, DOCX, or TXT resume.');
      err.statusCode = 400;
      throw err;
    }

    ensureStorageDir();

    // Remove previous stored file if replacing
    const existing = await ResumeRepository.findWithPathByStudentId(studentId);
    if (existing?.storage_path) {
      safeUnlink(existing.storage_path);
    }

    const storedFilename = `${crypto.randomUUID()}.${detected.ext}`;
    const storagePath = path.join(RESUME_STORAGE_DIR, storedFilename);
    fs.writeFileSync(storagePath, file.buffer);

    const extractedText = extractTextFromBuffer(file.buffer, detected.ext);
    const extractedData = parseResumeText(extractedText);
    const hasExtractedContent = Boolean(
      extractedData.full_name ||
        extractedData.email ||
        extractedData.programming_languages.length ||
        extractedData.frameworks.length ||
        extractedData.tools.length
    );

    const extractionStatus = hasExtractedContent ? 'parsed' : 'manual_fallback';

    return ResumeRepository.upsert(studentId, {
      original_filename: path.basename(file.originalname).slice(0, 250),
      stored_filename: storedFilename,
      mime_type: detected.mime,
      file_size_bytes: file.size || file.buffer.length,
      storage_path: storagePath,
      extracted_data: extractedData,
      extraction_status: extractionStatus,
    });
  },

  async reviewResume(studentId, reviewedData) {
    const existing = await ResumeRepository.findByStudentId(studentId);
    if (!existing) {
      // Allow saving manual review even if student skipped file upload
      return ResumeRepository.upsert(studentId, {
        original_filename: 'manual-profile.txt',
        stored_filename: `${crypto.randomUUID()}.txt`,
        mime_type: 'text/plain',
        file_size_bytes: 0,
        storage_path: '',
        extracted_data: reviewedData,
        extraction_status: 'manual_fallback',
      });
    }
    return ResumeRepository.saveReview(studentId, reviewedData);
  },

  async deleteMyResume(studentId) {
    const deleted = await ResumeRepository.deleteByStudentId(studentId);
    if (deleted?.storage_path) {
      safeUnlink(deleted.storage_path);
    }
    return { deleted: Boolean(deleted) };
  },
};

module.exports = ResumeService;
