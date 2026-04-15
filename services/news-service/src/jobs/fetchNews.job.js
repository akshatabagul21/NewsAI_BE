








const { upsertArticle } = require('../features/news/news.service');
const { publish } = require('../utils/rabbitmq');
const axios = require('axios');
const cron = require('node-cron');

const TOPIC_QUERIES = {
  tech:      'technology',
  bollywood: 'bollywood OR hindi cinema',
  sports:    'sports',
  finance:   'stock market OR economy',
  politics:  'politics India'
};

const fetchAndStore = async (topic, query) => {
  try {
    const { data } = await axios.get('https://newsapi.org/v2/everything', {
      params: { q: query, sortBy: 'publishedAt', pageSize: 10, language: 'en', apiKey: process.env.NEWS_API_KEY }
    });

    let newCount = 0;
    for (const a of data.articles) {
      if (!a.url || a.title === '[Removed]') continue;

      const inserted = await upsertArticle({
        title:       a.title,
        description: a.description,
        content:     a.content,
        url:         a.url,
        urlToImage:  a.urlToImage,
        sourceName:  a.source?.name,
        topic,
        publishedAt: new Date(a.publishedAt)
      });

      if (inserted) newCount++; // ON CONFLICT DO NOTHING returns null if duplicate
    }

    if (newCount > 0) {
      await publish('news.events', `news.new.${topic}`, { topic, count: newCount });
      console.log(`[${topic}] +${newCount} new articles`);
    }
  } catch (err) {
    console.error(`[${topic}] Fetch error:`, err.message);
  }
};

// Run on startup then every 15 mins
(async () => {
  for (const [topic, query] of Object.entries(TOPIC_QUERIES)) {
    await fetchAndStore(topic, query);
  }
})();

cron.schedule('*/15 * * * *', async () => {
  for (const [topic, query] of Object.entries(TOPIC_QUERIES)) {
    await fetchAndStore(topic, query);
  }
});























// const cron = require('node-cron');
// const axios = require('axios');
// const Article = require('../features/news/article.model');
// const { publish } = require('../utils/rabbitmq');

// // Map your app topics → NewsAPI search queries
// const TOPIC_QUERIES = {
//   tech:      'technology',
//   bollywood: 'bollywood OR hindi cinema',
//   sports:    'sports',
//   finance:   'stock market OR economy',
//   politics:  'politics India'
// };

// const fetchAndStore = async (topic, query) => {
//   try {
//     const { data } = await axios.get('https://newsapi.org/v2/everything', {
//       params: {
//         q:        query,
//         sortBy:   'publishedAt',
//         pageSize: 10,
//         language: 'en',
//         apiKey:   process.env.NEWS_API_KEY
//       }
//     });

//     const newArticles = [];
//     for (const a of data.articles) {
//       if (!a.url || a.title === '[Removed]') continue;
//       const exists = await Article.findOne({ url: a.url });
//       if (!exists) {
//         const saved = await Article.create({
//           title:       a.title,
//           description: a.description,
//           content:     a.content,
//           url:         a.url,
//           urlToImage:  a.urlToImage,
//           source:      a.source,
//           publishedAt: new Date(a.publishedAt),
//           topic
//         });
//         newArticles.push(saved);
//       }
//     }

//     if (newArticles.length > 0) {
//       // 📨 Notify other services via RabbitMQ
//       await publish('news.events', `news.new.${topic}`, {
//         topic,
//         count: newArticles.length,
//         articleIds: newArticles.map(a => a._id)
//       });
//       console.log(`[${topic}] Fetched ${newArticles.length} new articles`);
//     }
//   } catch (err) {
//     console.error(`Error fetching ${topic}:`, err.message);
//   }
// };

// // Run every 15 minutes
// cron.schedule('*/15 * * * *', async () => {
//   console.log('Fetching news...');
//   for (const [topic, query] of Object.entries(TOPIC_QUERIES)) {
//     await fetchAndStore(topic, query);
//   }
// });

// // Also run once on startup
// (async () => {
//   for (const [topic, query] of Object.entries(TOPIC_QUERIES)) {
//     await fetchAndStore(topic, query);
//   }
// })();

