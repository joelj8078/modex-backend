// scripts/migrate.js
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

const sql = fs.readFileSync(path.join(__dirname, '..', 'migrations', '001_init.sql')).toString();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

(async () => {
  try {
    console.log('Running migration...');
    await pool.query(sql);
    console.log('Migration finished.');
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    await pool.end();
    process.exit(1);
  }
})();
