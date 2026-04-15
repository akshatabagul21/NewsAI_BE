const authService = require('./auth.service');

const getMe = async (req, res) => {
  const user = await authService.getUserById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

const updatePreferences = async (req, res) => {
  const updated = await authService.updatePreferences(req.user.id, req.body.topics);
  res.json(updated);
};

const getUsersByTopic = async (req, res) => {
  const users = await authService.getUsersByTopic(req.query.topic);
  res.json(users);
};

module.exports = { getMe, updatePreferences, getUsersByTopic };