const { Pool, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');

// Required for Node.js — tells the driver to use ws package for WebSockets
neonConfig.webSocketConstructor = ws;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,                      // Neon free tier allows max 10 connections total
  idleTimeoutMillis: 30000,    // close idle connections after 30 sec
  connectionTimeoutMillis: 5000
});

pool.on('error', (err) => console.error('DB Pool error:', err));

// Simple query wrapper — always use $1, $2 params, NEVER string interpolation
const query = (text, params) => pool.query(text, params);

module.exports = { query, pool };