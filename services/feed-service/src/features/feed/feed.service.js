const axios = require('axios');

const scoreArticle = (article, preferredTopics) => {
  const ageHours = (Date.now() - new Date(article.publishedAt)) / 3_600_000;
  const recency    = Math.max(0, 1 - ageHours / 48);       // decays to 0 over 48 hours
  const topicMatch = preferredTopics.includes(article.topic) ? 1 : 0.2;
  const popularity = Math.min((article.shareCount || 0) / 50, 1); // caps at 50 shares = 1.0

  // Weighted formula: 40% recency + 40% topic match + 20% popularity
  return recency * 0.4 + topicMatch * 0.4 + popularity * 0.2;
};

const getPersonalizedFeed = async (userId, authHeader) => {
  // 1. Get user preferences
  const { data: user } = await axios.get(
    `${process.env.AUTH_SERVICE_URL}/api/auth/me`,
    { headers: { Authorization: authHeader } }
  );
  const preferredTopics = user.preferences?.topics || [];

  // 2. Get recent articles from news service
  const { data: articles } = await axios.get(
    `${process.env.NEWS_SERVICE_URL}/api/news?limit=50`
  );

  // 3. Score and sort
  const scored = articles
    .map(a => ({ ...a, score: scoreArticle(a, preferredTopics) }))
    .sort((a, b) => b.score - a.score);

  // 4. Related: top 4 same-topic articles (excluding rank 1)
  const topTopic = scored[0]?.topic;
  const related = scored.filter(a => a.topic === topTopic).slice(1, 5);

  return { feed: scored.slice(0, 20), related, preferences: preferredTopics };
};

module.exports = { getPersonalizedFeed };