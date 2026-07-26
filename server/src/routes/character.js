const express = require('express');
const router = express.Router();
const { createCharacter, getCharacter, getCharacterByUserId } = require('../controllers/characterController');
const authenticate = require('../middleware/auth');

router.post('/', authenticate, createCharacter);
router.get('/user/:userId', authenticate, getCharacterByUserId);
router.get('/:id', authenticate, getCharacter);

module.exports = router;