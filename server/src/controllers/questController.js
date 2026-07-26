const prisma = require('../services/prismaClient');
const { narrateEvent } = require('../services/gmService');
const createQuest = async (req, res) => {
  const { characterId, title, description, xpReward, statReward, deadline } = req.body;

  if (!characterId || !title || !description || !xpReward) {
    return res.status(400).json({ error: 'characterId, title, description and xpReward are required' });
  }

  const character = await prisma.character.findUnique({ where: { id: characterId } });
  if (!character) return res.status(404).json({ error: 'Character not found' });
  if (character.userId !== req.userId) return res.status(403).json({ error: 'Not your character' });

  let campaign = await prisma.campaign.findFirst({
    where: { characterId, title: 'Default' },
  });

  if (!campaign) {
    campaign = await prisma.campaign.create({
      data: {
        characterId,
        title: 'Default',
        narrative: 'Your personal quest log.',
        status: 'ACTIVE',
      },
    });
  }

  const quest = await prisma.quest.create({
    data: {
      title,
      description,
      xpReward: parseInt(xpReward),
      statReward: statReward || null,
      deadline: deadline ? new Date(deadline) : null,
      status: 'ACTIVE',
      campaignId: campaign.id,
    },
  });

  res.status(201).json(quest);
};

const getQuests = async (req, res) => {
  const { characterId } = req.params;

  const character = await prisma.character.findUnique({ where: { id: characterId } });
  if (!character) return res.status(404).json({ error: 'Character not found' });
  if (character.userId !== req.userId) return res.status(403).json({ error: 'Not your character' });

  const quests = await prisma.quest.findMany({
    where: { campaign: { characterId } },
    orderBy: { status: 'asc' },
  });

  res.json(quests);
};

const completeQuest = async (req, res) => {
  const { id } = req.params;

  const quest = await prisma.quest.findUnique({
    where: { id },
    include: { campaign: { include: { character: true } } },
  });

  if (!quest) return res.status(404).json({ error: 'Quest not found' });
  if (quest.campaign.character.userId !== req.userId) return res.status(403).json({ error: 'Not your quest' });
  if (quest.status === 'COMPLETED') return res.status(400).json({ error: 'Quest already completed' });

  await prisma.quest.update({
    where: { id },
    data: { status: 'COMPLETED', completedAt: new Date() },
  });

  const character = quest.campaign.character;
  const newXp = character.totalXp + quest.xpReward;
  const xpToLevel = character.level * 100;
  let leveled = false;

  if (newXp >= xpToLevel) {
    await prisma.character.update({
      where: { id: character.id },
      data: {
        totalXp: newXp - xpToLevel,
        level: { increment: 1 },
      },
    });

    // Boost the stat reward if present
    if (quest.statReward) {
      await prisma.stat.updateMany({
        where: { characterId: character.id, type: quest.statReward },
        data: { value: { increment: 1 } },
      });
    }

    leveled = true;
  } else {
    await prisma.character.update({
      where: { id: character.id },
      data: { totalXp: newXp },
    });
  }

  let gmNarration = '';
try {
  const character = quest.campaign.character;
  gmNarration = await narrateEvent('QUEST_COMPLETE', {
    characterName: character.name,
    level: character.level,
    characterClass: character.class,
    questTitle: quest.title,
    questDescription: quest.description,
    xpReward: quest.xpReward,
  });
} catch (e) {
  gmNarration = 'The Game Master is silent...';
}

res.json({ quest, leveled, gmNarration });
};

module.exports = { createQuest, getQuests, completeQuest };