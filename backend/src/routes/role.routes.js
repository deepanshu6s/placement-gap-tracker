const express = require('express');
const RoleController = require('../controllers/role.controller');
const validateRequest = require('../middleware/validateRequest');
const { roleSchema, requirementSchema } = require('../validators/role.validator');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Publicly readable for Career Roles Explorer & Role Comparison
router.get('/', RoleController.getAll);
router.get('/compare', RoleController.compare);
router.get('/:id', RoleController.getById);
router.get('/:id/requirements', RoleController.getRequirements);

// Protected management ops
router.use(authenticate);
router.use(authorize(['admin']));
router.post('/', validateRequest(roleSchema), RoleController.create);
router.put('/:id', validateRequest(roleSchema), RoleController.update);
router.delete('/:id', RoleController.deactivate); // Maps to deactivate

router.post('/:id/requirements', validateRequest(requirementSchema), RoleController.addRequirement);
router.put('/:id/requirements/:skillId', validateRequest(requirementSchema.omit({skill_id: true})), RoleController.updateRequirement);
router.delete('/:id/requirements/:skillId', RoleController.removeRequirement);

module.exports = router;
