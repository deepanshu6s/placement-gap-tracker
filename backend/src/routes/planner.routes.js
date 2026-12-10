const express = require('express');
const PlannerController = require('../controllers/planner.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const ensureStudentProfile = require('../middleware/ensureStudentProfile');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));
router.use(ensureStudentProfile);

router.get('/', PlannerController.getOverview);
router.put('/target', PlannerController.updateTarget);
router.post('/tasks', PlannerController.createTask);
router.patch('/tasks/:id', validateRequest.validateUuidParams('id'), PlannerController.updateTask);
router.delete('/tasks/:id', validateRequest.validateUuidParams('id'), PlannerController.deleteTask);

module.exports = router;
