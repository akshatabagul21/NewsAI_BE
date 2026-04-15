const aiService = require('./ai.service');

const summarize = async (req, res) => {
  const { articleId } = req.body;
  if (!articleId) return res.status(400).json({ message: 'articleId required' });
  const result = await aiService.summarizeArticle(articleId);
  res.json(result);
};

const getContext = async (req, res) => {
  const { articleId } = req.body;
  if (!articleId) return res.status(400).json({ message: 'articleId required' });
  const result = await aiService.getContext(articleId);
  res.json(result);
};

module.exports = { summarize, getContext };