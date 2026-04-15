const router = require('express').Router();
const authMiddleware = require('../../middleware/auth.middleware');
const { getFeed } = require('./feed.controller');

router.get('/', authMiddleware, getFeed);

module.exports = router;