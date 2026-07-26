require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({ 
  origin: ['http://localhost:5173', 'https://project-ascension-five.vercel.app'],
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/characters', require('./src/routes/character'));
app.use('/api/quests', require('./src/routes/quests'));
app.use('/api/boss', require('./src/routes/boss'));
// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Error handler (always last)
app.use(require('./src/middleware/errorHandler'));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});