const express = require('express');
const AssessmentController = require('../controllers/assessment.controller');
const validateRequest = require('../middleware/validateRequest');
const { startAttemptSchema, submitAttemptSchema, checkAnswerSchema } = require('../validators/assessment.validator');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const ensureStudentProfile = require('../middleware/ensureStudentProfile');

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));
router.use(ensureStudentProfile);

router.get('/topics', AssessmentController.getTopics);
router.get('/history', AssessmentController.getHistory);
router.post('/start', validateRequest(startAttemptSchema), AssessmentController.startAttempt);
router.post('/attempts', validateRequest(startAttemptSchema), AssessmentController.startAttempt);
router.get('/:attemptId/questions', AssessmentController.getAttemptQuestions);
router.get('/attempts/:attemptId/questions', AssessmentController.getAttemptQuestions);
router.post('/:attemptId/check-answer', validateRequest(checkAnswerSchema), AssessmentController.checkPracticeAnswer);
router.post('/:attemptId/submit', validateRequest(submitAttemptSchema), AssessmentController.submitAttempt);
router.get('/:attemptId/result', AssessmentController.getAttemptResult);
router.get('/attempts/:attemptId/result', AssessmentController.getAttemptResult);
router.get('/:attemptId/review', AssessmentController.getAttemptReview);
router.get('/attempts/:attemptId/review', AssessmentController.getAttemptReview);

module.exports = router;
