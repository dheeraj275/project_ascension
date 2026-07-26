const prisma = require('../services/prismaClient');

const createCharacter = async (req, res) => {
  const { name, characterClass } = req.body;
  const userId = req.userId;

  const validClasses = ['WARRIOR', 'MAGE', 'ROGUE'];
  if (!name || !characterClass) {
    return res.status(400).json({ error: 'Name and class are required' });
  }
  if (!validClasses.includes(characterClass)) {
    return res.status(400).json({ error: 'Invalid class' });
  }

  const character = await prisma.character.create({
    data: {
      userId,
      name,
      class: characterClass,
      stats: {
        create: [
          { type: 'STR', value: 5 },
          { type: 'INT', value: 5 },
          { type: 'AGI', value: 5 },
          { type: 'VIT', value: 5 },
          { type: 'WIS', value: 5 },
        ],
      },
    },
    include: {
      stats: true,
    },
  });

  res.status(201).json(character);
};
const getCharacter = async (req, res) => {
  const { id } = req.params;

  const character = await prisma.character.findUnique({
    where: { id },
    include: {
      stats: true,
      skills: true,
    },
  });

  if (!character) {
    return res.status(404).json({ error: 'Character not found' });
  }

  if (character.userId !== req.userId) {
    return res.status(403).json({ error: 'Not your character' });
  }

  res.json(character);
};
const getCharacterByUserId = async (req, res) => {
  const { userId } = req.params;

  if (userId !== req.userId) {
    return res.status(403).json({ error: 'Not authorized' });
  }

  const character = await prisma.character.findUnique({
    where: { userId },
    include: {
      stats: true,
      skills: true,
    },
  });

  if (!character) {
    return res.status(404).json({ error: 'Character not found' });
  }

  res.json(character);
};
module.exports = { createCharacter, getCharacter, getCharacterByUserId };