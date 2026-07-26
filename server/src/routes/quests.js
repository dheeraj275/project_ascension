const express = require('express');
const router = express.Router();
const { createQuest, getQuests, completeQuest } = require('../controllers/questController');
const authenticate = require('../middleware/auth');

router.post('/', authenticate, createQuest);
router.get('/:characterId', authenticate, getQuests);
router.patch('/:id/complete', authenticate, completeQuest);

module.exports = router;