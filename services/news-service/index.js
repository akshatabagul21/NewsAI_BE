require('dotenv').config();          // ← MUST be line 1, before anything else

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

require('./src/config/db');          // connects to Neon + prints "News DB connected ✓"
require('./src/jobs/fetchNews.job'); // starts cron + fetches on startup

const app = express();

app.use(helmet());
app.use(cors({
  origin: ['http://localhost:4200', 'https://your-vercel-app.vercel.app'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

app.use('/api/news', require('./src/features/news/news.routes'));
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'news-service' }));

app.listen(process.env.PORT || 3002, () =>
  console.log(`News Service running on :${process.env.PORT || 3002}`)
);