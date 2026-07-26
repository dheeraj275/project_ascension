const express = require('express');
const router = express.Router();
const { createBoss, defeatBoss, getBoss, attackBoss } = require('../controllers/bossController');
const authenticate = require('../middleware/auth');

router.post('/', authenticate, createBoss);
router.get('/:characterId', authenticate, getBoss);
router.patch('/:id/defeat', authenticate, defeatBoss);
router.patch('/:id/attack', authenticate, attackBoss);

module.exports = router;