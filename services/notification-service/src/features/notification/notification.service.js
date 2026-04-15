const db = require('../../config/db');
const axios = require('axios');
const { subscribe } = require('../../utils/rabbitmq');
const socketManager = require('../../socket/socket.manager');

const saveNotification = async (userId, message, topic) => {
  await db.query(
    `INSERT INTO notif_schema.notifications (user_id, message, topic)
     VALUES ($1, $2, $3)`,
    [userId, message, topic]
  );
};

const getUserNotifications = async (userId) => {
  const { rows } = await db.query(
    `SELECT * FROM notif_schema.notifications
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 20`,
    [userId]
  );
  return rows;
};

const markAllRead = async (userId) => {
  await db.query(
    `UPDATE notif_schema.notifications
     SET read = TRUE
     WHERE user_id = $1 AND read = FALSE`,
    [userId]
  );
};

const listenForNewArticles = async () => {
  await subscribe('news.events', 'news.new.*', 'notification-queue', async ({ topic, count }) => {
    const { data: users } = await axios.get(
      `${process.env.AUTH_SERVICE_URL}/api/auth/users-by-topic?topic=${topic}`
    );

    for (const user of users) {
      const msg = `📰 ${count} new ${topic} article${count > 1 ? 's' : ''} just arrived!`;
      await saveNotification(user.id, msg, topic);
      await socketManager.sendToUser(user.id, 'notification', { message: msg, topic, timestamp: new Date() });
    }
  });
};

module.exports = { saveNotification, getUserNotifications, markAllRead, listenForNewArticles };






// const axios = require('axios');
// const Notification = require('./notification.model');
// const socketManager = require('../../socket/socket.manager');
// const { subscribe } = require('../../utils/rabbitmq');

// const listenForNewArticles = async () => {
//   await subscribe('news.events', 'news.new.*', 'notification-queue', async (msg) => {
//     const { topic, count } = msg;

//     // Get users interested in this topic from Auth Service
//     const { data: users } = await axios.get(
//       `${process.env.AUTH_SERVICE_URL}/api/auth/users-by-topic?topic=${topic}`
//     );

//     for (const user of users) {
//       const notifMessage = `📰 ${count} new ${topic} article${count > 1 ? 's' : ''} just arrived!`;

//       // 1. Save to DB (for notification bell / history)
//       await Notification.create({ userId: user._id, message: notifMessage, topic });

//       // 2. Push via Socket.io if user is online
//       await socketManager.sendToUser(user._id.toString(), 'notification', {
//         message: notifMessage,
//         topic,
//         timestamp: new Date()
//       });
//     }
//   });
// };

// const getUserNotifications = (userId) =>
//   Notification.find({ userId }).sort({ createdAt: -1 }).limit(20);

// const markAsRead = (userId) =>
//   Notification.updateMany({ userId, read: false }, { read: true });

// module.exports = { listenForNewArticles, getUserNotifications, markAsRead };