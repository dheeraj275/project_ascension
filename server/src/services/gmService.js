const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const narrateEvent = async (eventType, context) => {
  let prompt = '';

  if (eventType === 'QUEST_COMPLETE') {
    prompt = `You are the Game Master of a dark RPG system called Ascension, inspired by Solo Leveling. 
A hunter named ${context.characterName} (Level ${context.level} ${context.characterClass}) just completed a quest called "${context.questTitle}".
Quest description: ${context.questDescription}
They earned ${context.xpReward} XP.

Narrate this achievement in 2-3 sentences in a dramatic, dark, Solo Leveling style. Address the hunter directly.`;
  }

  if (eventType === 'BOSS_DEFEATED') {
    prompt = `You are the Game Master of a dark RPG system called Ascension, inspired by Solo Leveling.
A hunter named ${context.characterName} (Level ${context.level} ${context.characterClass}) just defeated a boss called "${context.bossName}" (Difficulty: ${context.difficulty}).
They earned ${context.xpReward} XP.

Narrate this victory in 2-3 sentences in a dramatic, dark, Solo Leveling style. Address the hunter directly.`;
  }

  try {
    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }],
    });
    return message.content[0].text;
  } catch (e) {
    console.error('GM Service Error:', e.message);
    return 'The Game Master is silent...';
  }
};

module.exports = { narrateEvent };