require('dotenv').config();
const { pool } = require('../config/db');
const { seedPathPilot } = require('./seeds/004_pathpilot_seed');
const { seedQuestionBank } = require('./seeds/005_question_bank_seed');

async function runAllSeeds() {
  try {
    console.log('Running PathPilot seeds...');
    await seedPathPilot();
    await seedQuestionBank();
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runAllSeeds();
