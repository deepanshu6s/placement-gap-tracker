const express = require('express');
const ReadinessController = require('../controllers/readiness.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const ensureStudentProfile = require('../middleware/ensureStudentProfile');

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));
router.use(ensureStudentProfile);

router.get('/me', ReadinessController.getMyScore);
router.get('/me/history', ReadinessController.getMyHistory);

module.exports = router;
