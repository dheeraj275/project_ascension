const prisma = require('../services/prismaClient');
const { narrateEvent } = require('../services/gmService');
const createBoss = async (req, res) => {
  const { characterId, name, description, difficulty, timeLimitHrs, xpReward } = req.body;

  if (!characterId || !name || !description || !difficulty || !timeLimitHrs || !xpReward) {
    return res.status(400).json({ error: 'All fields are required' });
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

  const existing = await prisma.bossBattle.findUnique({
    where: { campaignId: campaign.id },
  });

  if (existing) return res.status(400).json({ error: 'Boss already exists for this campaign' });
  const hpMap = { E: 100, D: 250, C: 500, B: 1000, A: 2000, S: 5000 };
  const hp = hpMap[difficulty] || 100;
  const boss = await prisma.bossBattle.create({
  data: {
  campaignId: campaign.id,
  name,
  description,
  difficulty,
  timeLimitHrs: parseInt(timeLimitHrs),
  xpReward: parseInt(xpReward),
  status: 'ACTIVE',
  maxHp: hp,
  currentHp: hp,
},
  });

  res.status(201).json(boss);
};

const defeatBoss = async (req, res) => {
  const { id } = req.params;

  const boss = await prisma.bossBattle.findUnique({
    where: { id },
    include: { campaign: { include: { character: true } } },
  });

  if (!boss) return res.status(404).json({ error: 'Boss not found' });
  if (boss.campaign.character.userId !== req.userId) return res.status(403).json({ error: 'Not your boss' });
  if (boss.status === 'DEFEATED') return res.status(400).json({ error: 'Boss already defeated' });

  await prisma.bossBattle.update({
    where: { id },
    data: { status: 'DEFEATED' },
  });

  const character = boss.campaign.character;
  const newXp = character.totalXp + boss.xpReward;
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
    leveled = true;
  } else {
    await prisma.character.update({
      where: { id: character.id },
      data: { totalXp: newXp },
    });
  }

  let gmNarration = '';
try {
  gmNarration = await narrateEvent('BOSS_DEFEATED', {
    characterName: character.name,
    level: character.level,
    characterClass: character.class,
    bossName: boss.name,
    difficulty: boss.difficulty,
    xpReward: boss.xpReward,
  });
} catch (e) {
  gmNarration = 'The Game Master is silent...';
}

res.json({ boss, leveled, gmNarration });
};

const getBoss = async (req, res) => {
  const { characterId } = req.params;

  const character = await prisma.character.findUnique({ where: { id: characterId } });
  if (!character) return res.status(404).json({ error: 'Character not found' });
  if (character.userId !== req.userId) return res.status(403).json({ error: 'Not your character' });

  const campaign = await prisma.campaign.findFirst({
    where: { characterId, title: 'Default' },
    include: { bossBattle: true },
  });

  if (!campaign || !campaign.bossBattle) {
    return res.status(404).json({ error: 'No boss found' });
  }

  res.json(campaign.bossBattle);
};
const attackBoss = async (req, res) => {
  const { id } = req.params;

  const boss = await prisma.bossBattle.findUnique({
    where: { id },
    include: { campaign: { include: { character: { include: { stats: true } } } } },
  });

  if (!boss) return res.status(404).json({ error: 'Boss not found' });
  if (boss.campaign.character.userId !== req.userId) return res.status(403).json({ error: 'Not your boss' });
  if (boss.status === 'DEFEATED') return res.status(400).json({ error: 'Boss already defeated' });

  const character = boss.campaign.character;

  // Damage based on class
  const statMap = { WARRIOR: 'STR', MAGE: 'INT', ROGUE: 'AGI' };
  const statType = statMap[character.class];
  const stat = character.stats.find(s => s.type === statType);
  const baseDamage = (stat ? stat.value : 5) * 8;
  const variance = 0.8 + Math.random() * 0.4; // 0.8 to 1.2
  const damage = Math.floor(baseDamage * variance);

  const newHp = Math.max(0, boss.currentHp - damage);
  let defeated = false;
  let leveled = false;
  let gmNarration = '';

  if (newHp <= 0) {
    defeated = true;

    await prisma.bossBattle.update({
      where: { id },
      data: { currentHp: 0, status: 'DEFEATED' },
    });

    const newXp = character.totalXp + boss.xpReward;
    const xpToLevel = character.level * 100;

    if (newXp >= xpToLevel) {
      await prisma.character.update({
        where: { id: character.id },
        data: { totalXp: newXp - xpToLevel, level: { increment: 1 } },
      });
      leveled = true;
    } else {
      await prisma.character.update({
        where: { id: character.id },
        data: { totalXp: newXp },
      });
    }

    try {
      gmNarration = await narrateEvent('BOSS_DEFEATED', {
        characterName: character.name,
        level: character.level,
        characterClass: character.class,
        bossName: boss.name,
        difficulty: boss.difficulty,
        xpReward: boss.xpReward,
      });
    } catch (e) {
      gmNarration = 'The Game Master is silent...';
    }

  } else {
    await prisma.bossBattle.update({
      where: { id },
      data: { currentHp: newHp },
    });
  }

  res.json({ damage, currentHp: newHp, maxHp: boss.maxHp, defeated, leveled, gmNarration });
};
module.exports = { createBoss, defeatBoss, getBoss, attackBoss };