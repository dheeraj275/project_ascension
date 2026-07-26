import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [character, setCharacter] = useState(null);
  const [quests, setQuests] = useState([]);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchData = async () => {
      const charRes = await fetch(`https://project-ascension.onrender.com/api/characters/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const charData = await charRes.json();
      setCharacter(charData);

      const questRes = await fetch(`https://project-ascension.onrender.com/api/quests/${charData.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const questData = await questRes.json();
      setQuests(questData.filter(q => q.status === 'ACTIVE'));
    };

    fetchData();
  }, []);

  if (!character) return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      Loading...
    </div>
  );

  const xpPercent = Math.min((character.totalXp / (character.level * 100)) * 100, 100);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-3xl mx-auto">

        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

        {/* Character Card */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold">{character.name}</h2>
              <p className="text-indigo-400 font-semibold">{character.class}</p>
              <p className="text-gray-400">Level {character.level}</p>
            </div>
            <button
              onClick={() => navigate('/character')}
              className="text-indigo-400 hover:underline text-sm"
            >
              View Profile →
            </button>
          </div>

          {/* XP Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span>XP</span>
              <span>{character.totalXp} / {character.level * 100}</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div
                className="bg-indigo-500 h-3 rounded-full transition-all"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>

          {/* Stats Row */}
          <div className="flex gap-4 mt-4">
            {character.stats.map(stat => (
              <div key={stat.id} className="bg-gray-700 rounded px-3 py-2 text-center">
                <p className="text-indigo-400 text-xs font-bold">{stat.type}</p>
                <p className="text-lg font-bold">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Active Quests */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Active Quests</h2>
            <button
              onClick={() => navigate('/quests')}
              className="text-indigo-400 hover:underline text-sm"
            >
              View All →
            </button>
          </div>

          {quests.length === 0 ? (
            <p className="text-gray-400">No active quests. Go create some!</p>
          ) : (
            <div className="space-y-3">
              {quests.map(quest => (
                <div key={quest.id} className="bg-gray-700 rounded p-4 flex justify-between">
                  <div>
                    <p className="font-bold">{quest.title}</p>
                    <p className="text-gray-400 text-sm">{quest.description}</p>
                  </div>
                  <p className="text-indigo-400 font-bold">+{quest.xpReward} XP</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
