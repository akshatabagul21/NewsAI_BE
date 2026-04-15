require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('./src/config/db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.FRONTEND_URL } });

const socketManager = require('./src/socket/socket.manager');
socketManager.init(io);

io.on('connection', (socket) => {
  socket.on('register', async (userId) => {
    await socketManager.registerUser(userId, socket.id);
    console.log(`User ${userId} registered on socket ${socket.id}`);
  });
});

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());
app.use('/api/notifications', require('./src/features/notification/notification.routes'));

// Start RabbitMQ listener
const { listenForNewArticles } = require('./src/features/notification/notification.service');
listenForNewArticles().then(() => console.log('Listening for news events via RabbitMQ'));

server.listen(3005, () => console.log('Notification Service on :3005'));