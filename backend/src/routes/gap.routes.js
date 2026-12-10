const express = require('express');
const GapController = require('../controllers/gap.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const ensureStudentProfile = require('../middleware/ensureStudentProfile');

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));
router.use(ensureStudentProfile);

router.get('/me', GapController.getMyGaps);
router.post('/recompute', GapController.recompute);

module.exports = router;
