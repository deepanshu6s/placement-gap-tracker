const rateLimit = require('express-rate-limit');
const env = require('../config/env');
const { errorResponse } = require('../utils/response.utils');

const globalRateLimiter =
  env.NODE_ENV === 'test'
    ? (req, res, next) => next()
    : rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 500, // Accommodate SPA multi-endpoint page loads while bounding abuse
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
          return errorResponse(
            res,
            429,
            'RATE_LIMIT_EXCEEDED',
            'Too many requests from this IP. Please wait a few minutes and try again.'
          );
        },
      });

const authRateLimiter =
  env.NODE_ENV === 'test'
    ? (req, res, next) => next()
    : rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 25, // Limit failed auth attempts per IP
        skipSuccessfulRequests: true,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
          return errorResponse(
            res,
            429,
            'RATE_LIMIT_EXCEEDED',
            'Too many failed authentication attempts. Please wait 15 minutes before trying again.'
          );
        },
      });

module.exports = {
  globalRateLimiter,
  authRateLimiter,
};
