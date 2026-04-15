// auth-service/index.js
require('dotenv').config();          // ← must be FIRST
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const passport = require('passport');

require('./src/config/db');          // connect DB
require('./src/config/passport');    // register Google strategy

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(passport.initialize());

app.use('/api/auth', require('./src/features/auth/auth.routes'));
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(process.env.PORT || 3001, () =>
  console.log(`Auth Service running on :${process.env.PORT || 3001}`)
);