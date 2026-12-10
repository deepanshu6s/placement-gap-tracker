const { z } = require('zod');

const startAttemptSchema = z.object({
  skill_id: z.string().uuid(),
  mode: z.enum(['practice', 'timed', 'diagnostic', 'weak_topic']).optional().default('diagnostic'),
  difficulty_filter: z.enum(['all', 'easy', 'medium', 'hard']).optional().default('all'),
  question_count: z.number().int().min(1).max(30).optional(),
  time_limit_minutes: z.number().int().min(1).max(120).optional(),
});

const submitAttemptSchema = z.object({
  answers: z.array(
    z.object({
      question_id: z.string().uuid(),
      selected_option_id: z.string().uuid().nullable().optional(),
    })
  ),
});

const checkAnswerSchema = z.object({
  question_id: z.string().uuid(),
  selected_option_id: z.string().uuid(),
});

module.exports = {
  startAttemptSchema,
  submitAttemptSchema,
  checkAnswerSchema,
};
