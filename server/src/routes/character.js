const express = require('express');
const router = express.Router();
const { createCharacter, getCharacter } = require('../controllers/characterController');
const authenticate = require('../middleware/auth');

router.post('/', authenticate, createCharacter);
router.get('/:id', authenticate, getCharacter);

module.exports = router;