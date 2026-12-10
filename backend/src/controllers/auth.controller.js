const AuthService = require('../services/auth.service');
const env = require('../config/env');
const { successResponse, errorResponse } = require('../utils/response.utils');

const REFRESH_COOKIE_NAME = 'pathpilot_refresh_token';

const getRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
  maxAge: env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
});

const AuthController = {
  async register(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await AuthService.register(email, password);
      return successResponse(res, user, 201);
    } catch (err) {
      if (err.message === 'Email is already registered') {
        return errorResponse(res, 400, 'BAD_REQUEST', err.message);
      }
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const data = await AuthService.login(email, password);
      res.cookie(REFRESH_COOKIE_NAME, data.refreshToken, getRefreshCookieOptions());
      return successResponse(res, {
        user: data.user,
        accessToken: data.accessToken,
      });
    } catch (err) {
      if (err.message === 'Invalid credentials or inactive account') {
        return errorResponse(res, 401, 'UNAUTHORIZED', err.message);
      }
      next(err);
    }
  },

  async refresh(req, res, next) {
    try {
      const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
      if (!refreshToken) {
        return errorResponse(res, 401, 'UNAUTHORIZED', 'Refresh token missing');
      }
      const data = await AuthService.refresh(refreshToken);
      res.cookie(REFRESH_COOKIE_NAME, data.refreshToken, getRefreshCookieOptions());
      return successResponse(res, {
        accessToken: data.accessToken,
      });
    } catch (err) {
      res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
      return errorResponse(res, 401, 'UNAUTHORIZED', 'Invalid or expired refresh token');
    }
  },

  async logout(req, res, next) {
    try {
      const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken || null;
      const userId = req.user?.userId || null;
      await AuthService.logout(refreshToken, userId);
      res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
      return successResponse(res, { message: 'Logged out successfully' });
    } catch (err) {
      next(err);
    }
  },

  async me(req, res, next) {
    try {
      return successResponse(res, req.user);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = AuthController;
