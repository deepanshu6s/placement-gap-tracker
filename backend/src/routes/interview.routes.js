const express = require('express');
const InterviewController = require('../controllers/interview.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const ensureStudentProfile = require('../middleware/ensureStudentProfile');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));
router.use(ensureStudentProfile);

router.get('/questions', InterviewController.getQuestions);
router.put('/questions/:questionId', validateRequest.validateUuidParams('questionId'), InterviewController.updateQuestionProgress);
router.get('/mocks', InterviewController.getMocks);
router.post('/mocks', InterviewController.createMock);
router.get('/star', InterviewController.getStarEntries);
router.post('/star', InterviewController.saveStarEntry);
router.delete('/star/:id', validateRequest.validateUuidParams('id'), InterviewController.deleteStarEntry);

module.exports = router;
