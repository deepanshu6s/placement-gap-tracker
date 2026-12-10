const express = require('express');
const healthRoutes = require('./health.routes');

const authRoutes = require('./auth.routes');
const studentRoutes = require('./student.routes');
const roleRoutes = require('./role.routes');
const skillRoutes = require('./skill.routes');
const questionRoutes = require('./question.routes'); // <-- Add this
const assessmentRoutes = require('./assessment.routes');
const gapRoutes = require('./gap.routes');
const readinessRoutes = require('./readiness.routes');
const recommendationRoutes = require('./recommendation.routes');
const preparationRoutes = require('./preparation.routes');
const dsaRoutes = require('./dsa.routes');
const plannerRoutes = require('./planner.routes');
const interviewRoutes = require('./interview.routes');
const applicationRoutes = require('./application.routes');

const router = express.Router();

// Foundation Routes (Phase 1)
router.use('/health', healthRoutes);

// Feature Routes
router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/roles', roleRoutes);
router.use('/skills', skillRoutes);
router.use('/questions', questionRoutes);
router.use('/assessments', assessmentRoutes);
router.use('/skill-gaps', gapRoutes);
router.use('/readiness', readinessRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/preparation', preparationRoutes);
router.use('/dsa', dsaRoutes);
router.use('/planner', plannerRoutes);
router.use('/interview-prep', interviewRoutes);
router.use('/applications', applicationRoutes);

module.exports = router;
