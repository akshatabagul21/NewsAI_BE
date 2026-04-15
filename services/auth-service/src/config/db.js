// src/config/db.js
require('dotenv').config();
const { Pool, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is missing in .env');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

// Test the connection immediately on startup
pool.query('SELECT 1')
  .then(() => console.log('Auth DB connected ✓'))
  .catch((err) => {
    console.error('❌ Auth DB connection failed:', err.message);
    process.exit(1);   // crash loudly — don't run with no DB
  });

pool.on('error', (err) => console.error('DB Pool error:', err.message));

const query = (text, params) => pool.query(text, params);

module.exports = { query, pool };





// const mongoose = require('mongoose');
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log('Auth DB connected'))
//   .catch(err => { console.error(err); process.exit(1); });


