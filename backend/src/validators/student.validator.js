const { z } = require('zod');

const studentProfileSchema = z.object({
  full_name: z.string().min(2).max(150),
  branch: z.string().min(2).max(100),
  batch_year: z.number().int().min(2000).max(2100),
  roll_number: z.string().max(50).optional().nullable(),
  cgpa: z.number().min(0).max(10).optional().nullable(),
  linkedin_url: z.string().url().optional().nullable().or(z.literal('')),
  github_url: z.string().url().optional().nullable().or(z.literal('')),
  target_role_id: z.string().uuid().optional().nullable(),
});

const updateTargetRoleSchema = z.object({
  target_role_id: z.string().uuid('Valid target_role_id UUID is required'),
});

const resumeReviewSchema = z.object({
  full_name: z.string().max(150).optional().default(''),
  email: z.string().max(255).optional().default(''),
  phone: z.string().max(50).optional().default(''),
  degree: z.string().max(100).optional().default(''),
  branch: z.string().max(100).optional().default(''),
  graduation_year: z.number().int().min(2000).max(2100).nullable().optional(),
  programming_languages: z.array(z.string()).optional().default([]),
  technical_skills: z.array(z.string()).optional().default([]),
  frameworks: z.array(z.string()).optional().default([]),
  tools: z.array(z.string()).optional().default([]),
  projects: z.array(z.any()).optional().default([]),
  certifications: z.array(z.any()).optional().default([]),
  experience: z.array(z.any()).optional().default([]),
});

module.exports = {
  studentProfileSchema,
  updateTargetRoleSchema,
  resumeReviewSchema,
};
