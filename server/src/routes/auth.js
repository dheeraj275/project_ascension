const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
const protect = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/login
router.post('/login', login);

// GET /api/auth/me (protected - requires token)
router.get('/me', protect, (req, res) => {
  res.json({ message: 'Token is valid', userId: req.userId });
});

module.exports = router;