const model = require('../../config/gemini');
const axios = require('axios');

const summarizeArticle = async (articleId) => {
  const { data: article } = await axios.get(
    `${process.env.NEWS_SERVICE_URL}/api/news/${articleId}`
  );

  const prompt = `You are a concise news summarizer.
  
Summarize this article in EXACTLY 3 bullet points. Each bullet max 20 words.

Title: ${article.title}
Content: ${(article.content || article.description || '').slice(0, 1500)}

Respond ONLY with the 3 bullet points. No intro, no outro.`;

  const result = await model.generateContent(prompt);
  return { summary: result.response.text(), articleId };
};

const getContext = async (articleId) => {
  const { data: article } = await axios.get(
    `${process.env.NEWS_SERVICE_URL}/api/news/${articleId}`
  );

  const prompt = `You are a knowledgeable news analyst.

Given this news headline: "${article.title}"

Provide in this exact format:
**Background:** (2 sentences of history/context)
**Why it matters:** (1 sentence)  
**Key fact:** (1 interesting related fact)

Be factual and concise.`;

  const result = await model.generateContent(prompt);
  return { context: result.response.text(), articleId };
};

module.exports = { summarizeArticle, getContext };