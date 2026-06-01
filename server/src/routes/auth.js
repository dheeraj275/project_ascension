const express = require('express');
const router = express.Router();

// Placeholder - we will fill this in next
router.get('/test', (req, res) => {
  res.json({ message: 'Auth route is working' });
});

module.exports = router;