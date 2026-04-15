const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const authMiddleware = require('../../middleware/auth.middleware');
const ctrl = require('./ai.controller');

// Gemini free tier: 15 req/min — enforce that here
const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 15 });

router.post('/summarize', authMiddleware, aiLimiter, ctrl.summarize);
router.post('/context',   authMiddleware, aiLimiter, ctrl.getContext);

module.exports = router;