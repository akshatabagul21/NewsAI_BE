const newsService = require('./news.service');

const getArticles = async (req, res) => {
  const articles = await newsService.getArticles(req.query);
  res.json(articles);
};

const getArticleById = async (req, res) => {
  const article = await newsService.getArticleById(req.params.id);
  if (!article) return res.status(404).json({ message: 'Article not found' });
  res.json(article);
};

const searchArticles = async (req, res) => {
  const { q, topic } = req.query;
  if (!q) return res.status(400).json({ message: 'Search query required' });
  const results = await newsService.searchArticles(q, topic);
  res.json(results);
};

const shareArticle = async (req, res) => {
  const article = await newsService.incrementShare(req.params.id);
  if (!article) return res.status(404).json({ message: 'Article not found' });
  res.json({ shareUrl: article.url, shareCount: article.shareCount });
};

module.exports = { getArticles, getArticleById, searchArticles, shareArticle };