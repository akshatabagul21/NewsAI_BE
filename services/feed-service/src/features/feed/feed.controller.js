const feedService = require('./feed.service');

const getFeed = async (req, res) => {
  try {
    const result = await feedService.getPersonalizedFeed(
      req.user.id,
      req.headers.authorization
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Could not load feed', error: err.message });
  }
};

module.exports = { getFeed };