const express = require('express');
const RecommendationController = require('../controllers/recommendation.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const ensureStudentProfile = require('../middleware/ensureStudentProfile');

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));
router.use(ensureStudentProfile);

router.get('/me', RecommendationController.getMyRecommendations);
router.get('/coach', RecommendationController.getCoachInsights);
router.post('/generate', RecommendationController.generate);
router.post('/:id/dismiss', RecommendationController.dismiss);

module.exports = router;
