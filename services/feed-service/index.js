// In every service's index.js
const cors = require('cors');
app.use(cors({
  origin: ['http://localhost:4200', 'https://your-vercel-app.vercel.app'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));