// const User = require('./user.model');

// const getUserById = (id) => User.findById(id).select('-googleId');

// const updatePreferences = (id, topics) =>
//   User.findByIdAndUpdate(id, { 'preferences.topics': topics }, { new: true }).select('preferences');

// // Called internally by Notification Service
// const getUsersByTopic = (topic) =>
//   User.find({ 'preferences.topics': topic }).select('_id name email');

// module.exports = { getUserById, updatePreferences, getUsersByTopic };

const db = require('../../config/db');

// Find user by Google ID
const findByGoogleId = async (googleId) => {
  const { rows } = await db.query(
    `SELECT u.*, p.topics
     FROM auth_schema.users u
     LEFT JOIN auth_schema.user_preferences p ON u.id = p.user_id
     WHERE u.google_id = $1`,
    [googleId]
  );
  return rows[0] || null;
};

// Create new user + empty preferences in one transaction
const createUser = async ({ googleId, email, name, avatar }) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `INSERT INTO auth_schema.users (google_id, email, name, avatar)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [googleId, email, name, avatar]
    );
    const user = rows[0];

    await client.query(
      `INSERT INTO auth_schema.user_preferences (user_id, topics)
       VALUES ($1, '{}')`,
      [user.id]
    );

    await client.query('COMMIT');
    return { ...user, topics: [] };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release(); // ALWAYS release back to pool
  }
};

const getUserById = async (id) => {
  const { rows } = await db.query(
    `SELECT u.id, u.email, u.name, u.avatar, u.created_at, p.topics
     FROM auth_schema.users u
     LEFT JOIN auth_schema.user_preferences p ON u.id = p.user_id
     WHERE u.id = $1`,
    [id]
  );
  return rows[0] || null;
};

const updatePreferences = async (userId, topics) => {
  const { rows } = await db.query(
    `INSERT INTO auth_schema.user_preferences (user_id, topics)
     VALUES ($1, $2)
     ON CONFLICT (user_id)
     DO UPDATE SET topics = $2
     RETURNING topics`,
    [userId, topics]   // topics is a JS array — pg serializes it automatically
  );
  return rows[0];
};

// Called by Notification Service — find users who like a topic
const getUsersByTopic = async (topic) => {
  const { rows } = await db.query(
    `SELECT u.id, u.name, u.email
     FROM auth_schema.users u
     JOIN auth_schema.user_preferences p ON u.id = p.user_id
     WHERE $1 = ANY(p.topics)`,  
    //   -- ANY checks if value exists in array
    // [topic]
  );
  return rows;
};

module.exports = { findByGoogleId, createUser, getUserById, updatePreferences, getUsersByTopic };