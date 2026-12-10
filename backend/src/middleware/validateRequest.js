const { z } = require('zod');

const validateRequest = (schema) => async (req, res, next) => {
  try {
    req.body = await schema.parseAsync(req.body);
    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      const issues = err.issues.map((i) => ({
        field: i.path.join('.'),
        path: i.path.join('.'),
        message: i.message,
      }));
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: issues,
        },
      });
    }
    next(err);
  }
};

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

validateRequest.validateUuidParams = (...paramNames) => (req, res, next) => {
  for (const name of paramNames) {
    const val = req.params[name];
    if (val !== undefined && !uuidRegex.test(val)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: `Invalid UUID format for parameter '${name}'`,
          details: [{ field: name, message: 'Must be a valid UUID' }],
        },
      });
    }
  }
  next();
};

module.exports = validateRequest;
