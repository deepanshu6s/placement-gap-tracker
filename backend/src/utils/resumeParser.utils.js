const zlib = require('zlib');

/**
 * Validates file signature (magic bytes) instead of trusting browser Content-Type.
 * Supports PDF, DOCX (ZIP container), and plain UTF-8 text.
 */
function detectFileTypeByMagicBytes(buffer, originalName = '') {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null;

  // PDF: %PDF-
  if (buffer.slice(0, 5).toString('ascii') === '%PDF-') {
    return { ext: 'pdf', mime: 'application/pdf' };
  }

  // DOCX: PK\x03\x04 (ZIP header) + .docx extension check
  if (buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04) {
    const lower = originalName.toLowerCase();
    if (lower.endsWith('.docx')) {
      return {
        ext: 'docx',
        mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      };
    }
    return null;
  }

  // Plain text fallback (.txt)
  if (originalName.toLowerCase().endsWith('.txt')) {
    const sample = buffer.slice(0, Math.min(buffer.length, 2048));
    const hasNull = sample.includes(0x00);
    if (!hasNull) {
      return { ext: 'txt', mime: 'text/plain' };
    }
  }

  return null;
}

/**
 * Lightweight DOCX XML extractor using Node built-in zlib (no external binary deps).
 */
function extractDocxText(buffer) {
  try {
    const target = Buffer.from('word/document.xml');
    let offset = 0;
    while (offset < buffer.length - 30) {
      // Local file header signature 0x04034b50
      if (
        buffer[offset] === 0x50 &&
        buffer[offset + 1] === 0x4b &&
        buffer[offset + 2] === 0x03 &&
        buffer[offset + 3] === 0x04
      ) {
        const compression = buffer.readUInt16LE(offset + 8);
        const compressedSize = buffer.readUInt32LE(offset + 18);
        const fileNameLen = buffer.readUInt16LE(offset + 26);
        const extraLen = buffer.readUInt16LE(offset + 28);
        const nameStart = offset + 30;
        const nameBuf = buffer.slice(nameStart, nameStart + fileNameLen);
        const dataStart = nameStart + fileNameLen + extraLen;

        if (nameBuf.equals(target) && compressedSize > 0 && dataStart + compressedSize <= buffer.length) {
          const raw = buffer.slice(dataStart, dataStart + compressedSize);
          const xmlBuf = compression === 8 ? zlib.inflateRawSync(raw) : compression === 0 ? raw : null;
          if (xmlBuf) {
            const xml = xmlBuf.toString('utf8');
            return xml
              .replace(/<\/w:p>/g, '\n')
              .replace(/<[^>]+>/g, ' ')
              .replace(/&amp;/g, '&')
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/[ \t]+/g, ' ')
              .trim();
          }
        }
        offset = dataStart + Math.max(compressedSize, 1);
      } else {
        offset++;
      }
    }
  } catch {
    // Graceful fallback if compressed differently or data descriptor used
  }
  return '';
}

/**
 * Lightweight PDF text extractor for uncompressed/standard text streams.
 * Falls back cleanly to empty string for scanned/encrypted PDFs.
 */
function extractPdfText(buffer) {
  try {
    const raw = buffer.toString('latin1');
    const chunks = [];
    const regex = /\(([^()\\]{2,200})\)/g;
    let match;
    while ((match = regex.exec(raw)) !== null) {
      const cleaned = match[1].replace(/[^\x20-\x7E\n]/g, ' ').trim();
      if (cleaned.length >= 2 && /[a-zA-Z0-9]/.test(cleaned)) {
        chunks.push(cleaned);
      }
    }
    return chunks.join(' ');
  } catch {
    return '';
  }
}

function extractTextFromBuffer(buffer, ext) {
  if (ext === 'txt') return buffer.toString('utf8');
  if (ext === 'docx') return extractDocxText(buffer);
  if (ext === 'pdf') return extractPdfText(buffer);
  return '';
}

const KNOWN_LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C', 'Go', 'Rust', 'SQL', 'HTML', 'CSS'];
const KNOWN_FRAMEWORKS = ['React', 'Next.js', 'Node.js', 'Express', 'Spring Boot', 'Django', 'Flask', 'FastAPI', 'Tailwind CSS', 'Angular', 'Vue'];
const KNOWN_TOOLS = ['Git', 'GitHub', 'Docker', 'Kubernetes', 'AWS', 'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Linux', 'Postman', 'Jest', 'Vitest'];
const KNOWN_SKILLS = ['Data Structures', 'Algorithms', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks', 'System Design', 'REST APIs', 'Unit Testing', 'CI/CD'];

function matchKeywords(text, list) {
  const lower = text.toLowerCase();
  return list.filter((item) => {
    const escaped = item.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = item.length <= 2 ? new RegExp(`\\b${escaped}\\b`, 'i') : new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    return pattern.test(lower);
  });
}

/**
 * Extracts structured candidate fields from resume text without fabricating missing data.
 */
function parseResumeText(text) {
  const safeText = (text || '').trim();
  if (!safeText) {
    return {
      full_name: '',
      email: '',
      phone: '',
      degree: '',
      branch: '',
      graduation_year: null,
      programming_languages: [],
      technical_skills: [],
      frameworks: [],
      tools: [],
      projects: [],
      certifications: [],
      experience: [],
    };
  }

  const lines = safeText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const emailMatch = safeText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = safeText.match(/(?:\+?\d{1,3}[\s-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/);
  const yearMatch = safeText.match(/\b(202[2-9]|2030)\b/);

  let branch = '';
  if (/computer science|cse|\bcs\b/i.test(safeText)) branch = 'CS';
  else if (/information technology|\bit\b/i.test(safeText)) branch = 'IT';
  else if (/electronics|ece/i.test(safeText)) branch = 'ECE';
  else if (/electrical|\bee\b/i.test(safeText)) branch = 'EE';
  else if (/mechanical|mech/i.test(safeText)) branch = 'MECH';

  let degree = '';
  if (/b\.?\s?tech|bachelor of technology/i.test(safeText)) degree = 'B.Tech';
  else if (/b\.?\s?e\.?\b|bachelor of engineering/i.test(safeText)) degree = 'B.E.';
  else if (/m\.?\s?tech|master of technology/i.test(safeText)) degree = 'M.Tech';
  else if (/bca/i.test(safeText)) degree = 'BCA';
  else if (/mca/i.test(safeText)) degree = 'MCA';

  const firstLine = lines[0] || '';
  const plausibleName =
    firstLine.length >= 3 && firstLine.length <= 60 && !firstLine.includes('@') && /^[a-zA-Z\s.]+$/.test(firstLine)
      ? firstLine
      : '';

  return {
    full_name: plausibleName,
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0] : '',
    degree,
    branch,
    graduation_year: yearMatch ? parseInt(yearMatch[1], 10) : null,
    programming_languages: matchKeywords(safeText, KNOWN_LANGUAGES),
    technical_skills: matchKeywords(safeText, KNOWN_SKILLS),
    frameworks: matchKeywords(safeText, KNOWN_FRAMEWORKS),
    tools: matchKeywords(safeText, KNOWN_TOOLS),
    projects: [],
    certifications: [],
    experience: [],
  };
}

module.exports = {
  detectFileTypeByMagicBytes,
  extractTextFromBuffer,
  parseResumeText,
};
