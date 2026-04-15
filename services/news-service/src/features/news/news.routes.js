const router = require('express').Router();
const authMiddleware = require('../../middleware/auth.middleware');
const ctrl = require('./news.controller');

router.get('/',           ctrl.getArticles);           // public feed
router.get('/search',     ctrl.searchArticles);         // public search
router.get('/:id',        ctrl.getArticleById);         // public article
router.post('/:id/share', authMiddleware, ctrl.shareArticle); // protected

module.exports = router;