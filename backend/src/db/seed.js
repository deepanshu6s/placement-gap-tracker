require('dotenv').config();
const { pool } = require('../config/db');
const { seedPathPilot } = require('./seeds/004_pathpilot_seed');

async function runAllSeeds() {
  try {
    console.log('Running PathPilot seeds...');
    await seedPathPilot();
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runAllSeeds();
