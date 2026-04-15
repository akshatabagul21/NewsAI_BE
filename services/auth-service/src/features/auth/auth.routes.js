const router = require('express').Router();
const passport = require('passport');
const authMiddleware = require('../../middleware/auth.middleware');
const ctrl = require('./auth.controller');

// OAuth flow
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);
router.get('/google/callback',
  passport.authenticate('google', { session: false }),
  (req, res) => {
    // Send token to Angular via redirect
    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${req.user.token}`);
  }
);

// Protected routes
router.get('/me',                 authMiddleware, ctrl.getMe);
router.put('/preferences',        authMiddleware, ctrl.updatePreferences);

// Internal route (called by notification service) — add IP whitelist in prod
router.get('/users-by-topic',     ctrl.getUsersByTopic);

module.exports = router;