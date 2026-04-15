const Redis = require('ioredis');
const redis = new Redis(process.env.UPSTASH_REDIS_URL);

let io;

const init = (socketIoInstance) => { io = socketIoInstance; };

const registerUser = async (userId, socketId) => {
  await redis.set(`socket:${userId}`, socketId, 'EX', 86400); // expires in 24h
};

const sendToUser = async (userId, event, data) => {
  const socketId = await redis.get(`socket:${userId}`);
  if (socketId && io) io.to(socketId).emit(event, data);
};

module.exports = { init, registerUser, sendToUser };