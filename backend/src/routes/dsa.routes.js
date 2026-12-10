const express = require('express');
const DsaController = require('../controllers/dsa.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const ensureStudentProfile = require('../middleware/ensureStudentProfile');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));
router.use(ensureStudentProfile);

router.get('/topics', DsaController.getStudio);
router.post('/problems', DsaController.addProblem);
router.put('/problems/:problemId/progress', validateRequest.validateUuidParams('problemId'), DsaController.updateProgress);

module.exports = router;
