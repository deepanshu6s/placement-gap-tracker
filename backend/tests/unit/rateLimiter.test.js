const express = require('express');
const request = require('supertest');

describe('Rate Limiter Middleware Status & Envelope Integrity', () => {
  const origEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = origEnv;
    jest.resetModules();
  });

  it('returns HTTP 429 with RATE_LIMIT_EXCEEDED JSON envelope (never 500 Invalid status code)', async () => {
    process.env.NODE_ENV = 'development';
    process.env.JWT_SECRET = 'test-jwt-secret-minimum-32-characters';
    process.env.REFRESH_TOKEN_SECRET = 'test-refresh-secret-minimum-32-chars';
    jest.resetModules();

    const { authRateLimiter } = require('../../src/middleware/rateLimiter');
    const app = express();
    app.post('/test-login', authRateLimiter, (req, res) => res.status(401).json({ success: false }));

    let lastRes;
    for (let i = 0; i < 26; i++) {
      lastRes = await request(app).post('/test-login').send({});
    }

    expect(lastRes.status).toBe(429);
    expect(lastRes.body.success).toBe(false);
    expect(lastRes.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
    expect(lastRes.body.error.message).toContain('Too many failed authentication attempts');
  });
});
