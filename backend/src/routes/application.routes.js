const express = require('express');
const ApplicationController = require('../controllers/application.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const ensureStudentProfile = require('../middleware/ensureStudentProfile');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));
router.use(ensureStudentProfile);

router.get('/', ApplicationController.list);
router.post('/', ApplicationController.create);
router.patch('/:id', validateRequest.validateUuidParams('id'), ApplicationController.update);
router.delete('/:id', validateRequest.validateUuidParams('id'), ApplicationController.remove);

module.exports = router;
