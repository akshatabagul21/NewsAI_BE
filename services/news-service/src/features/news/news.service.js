// const Article = require('./article.model');

// const getArticles = ({ topic, page = 1, limit = 10 }) => {
//   const filter = topic ? { topic } : {};
//   return Article.find(filter)
//     .sort({ publishedAt: -1 })
//     .skip((page - 1) * limit)
//     .limit(Number(limit));
// };

// const getArticleById = (id) => Article.findById(id);

// const searchArticles = (query, topic) => {
//   const filter = { $text: { $search: query } };
//   if (topic) filter.topic = topic;
//   return Article.find(filter, { score: { $meta: 'textScore' } })
//     .sort({ score: { $meta: 'textScore' } })
//     .limit(20);
// };

// const incrementShare = (id) =>
//   Article.findByIdAndUpdate(id, { $inc: { shareCount: 1 } }, { new: true });

// const getRecentByTopics = (topics, limit = 50) =>
//   Article.find({ topic: { $in: topics } })
//     .sort({ publishedAt: -1 })
//     .limit(limit);

// module.exports = { getArticles, getArticleById, searchArticles, incrementShare, getRecentByTopics };

const db = require('../../config/db');

const getArticles = async ({ topic, page = 1, limit = 10 }) => {
  const offset = (page - 1) * Number(limit);
  const params = [Number(limit), offset];
  let whereClause = '';

  if (topic) {
    whereClause = `WHERE topic = $3::news_schema.topic_enum`;
    params.push(topic);
  }

  const { rows } = await db.query(
    `SELECT * FROM news_schema.articles
     ${whereClause}
     ORDER BY published_at DESC
     LIMIT $1 OFFSET $2`,
    params
  );
  return rows;
};

const getArticleById = async (id) => {
  const { rows } = await db.query(
    `SELECT * FROM news_schema.articles WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
};

// Upsert — insert if URL doesn't exist, skip if it does
const upsertArticle = async ({ title, description, content, url, urlToImage, sourceName, topic, publishedAt }) => {
  const { rows } = await db.query(
    `INSERT INTO news_schema.articles
       (title, description, content, url, url_to_image, source_name, topic, published_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7::news_schema.topic_enum, $8)
     ON CONFLICT (url) DO NOTHING
     RETURNING id, created_at`,
    [title, description, content, url, urlToImage, sourceName, topic, publishedAt]
  );
  return rows[0]; // null if article already existed
};

// Full-text search using PostgreSQL's to_tsvector
const searchArticles = async (query, topic) => {
  const params = [query];
  let topicFilter = '';

  if (topic) {
    topicFilter = `AND topic = $2::news_schema.topic_enum`;
    params.push(topic);
  }

  const { rows } = await db.query(
    `SELECT *,
       ts_rank(
         to_tsvector('english', title || ' ' || COALESCE(description, '')),
         plainto_tsquery('english', $1)
       ) AS rank
     FROM news_schema.articles
     WHERE to_tsvector('english', title || ' ' || COALESCE(description, ''))
           @@ plainto_tsquery('english', $1)
     ${topicFilter}
     ORDER BY rank DESC
     LIMIT 20`,
    params
  );
  return rows;
};

const incrementShare = async (id) => {
  const { rows } = await db.query(
    `UPDATE news_schema.articles
     SET share_count = share_count + 1
     WHERE id = $1
     RETURNING id, url, share_count`,
    [id]
  );
  return rows[0];
};

// Used by Feed Service
const getRecentArticles = async (limit = 50) => {
  const { rows } = await db.query(
    `SELECT * FROM news_schema.articles
     ORDER BY published_at DESC
     LIMIT $1`,
    [limit]
  );
  return rows;
};

module.exports = { getArticles, getArticleById, upsertArticle, searchArticles, incrementShare, getRecentArticles };