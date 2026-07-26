import { useEffect, useState } from 'react';

export default function Quests() {
  const [quests, setQuests] = useState([]);
  const [characterId, setCharacterId] = useState('');
  const [form, setForm] = useState({ title: '', description: '', xpReward: '', statReward: '' });
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchCharacter = async () => {
      const res = await fetch(`https://project-ascension.onrender.com/api/characters/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCharacterId(data.id);
      fetchQuests(data.id);
    };
    fetchCharacter();
  }, []);

  const fetchQuests = async (cId) => {
    const res = await fetch(`https://project-ascension.onrender.com/api/quests/${cId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setQuests(data);
  };

  const handleCreate = async () => {
    if (!form.title || !form.description || !form.xpReward) {
      setError('Title, description and XP reward are required');
      return;
    }

    const res = await fetch('https://project-ascension.onrender.com/api/quests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...form, characterId }),
    });

    const data = await res.json();
    if (!res.ok) { setError(data.error || 'Failed to create quest'); return; }

    setForm({ title: '', description: '', xpReward: '', statReward: '' });
    setError('');
    fetchQuests(characterId);
  };

  const handleComplete = async (questId) => {
    const res = await fetch(`https://project-ascension.onrender.com/api/quests/${questId}/complete`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (data.gmNarration && data.gmNarration !== 'The Game Master is silent...') {
      alert(`📜 Game Master:\n\n${data.gmNarration}${data.leveled ? '\n\n⚔ LEVEL UP!' : ''}`);
    } else if (data.leveled) {
      alert('⚔ LEVEL UP! You have grown stronger.');
    }

    fetchQuests(characterId);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">

        <h1 className="text-3xl font-bold mb-6">Quests</h1>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">New Quest</h2>
          {error && <p className="text-red-400 mb-3">{error}</p>}
          <input
            type="text" placeholder="Title" value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full bg-gray-700 p-3 rounded mb-3 outline-none"
          />
          <input
            type="text" placeholder="Description" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full bg-gray-700 p-3 rounded mb-3 outline-none"
          />
          <div className="flex gap-3 mb-3">
            <input
              type="number" placeholder="XP Reward" value={form.xpReward}
              onChange={(e) => setForm({ ...form, xpReward: e.target.value })}
              className="w-full bg-gray-700 p-3 rounded outline-none"
            />
            <select
              value={form.statReward}
              onChange={(e) => setForm({ ...form, statReward: e.target.value })}
              className="w-full bg-gray-700 p-3 rounded outline-none"
            >
              <option value="">No Stat Reward</option>
              <option value="STR">STR</option>
              <option value="INT">INT</option>
              <option value="AGI">AGI</option>
              <option value="VIT">VIT</option>
              <option value="WIS">WIS</option>
            </select>
          </div>
          <button onClick={handleCreate} className="w-full bg-indigo-600 hover:bg-indigo-500 p-3 rounded font-bold">
            Create Quest
          </button>
        </div>

        <div className="space-y-4">
          {quests.map((quest) => (
            <div key={quest.id} className={`bg-gray-800 rounded-lg p-5 flex justify-between items-center ${quest.status === 'COMPLETED' ? 'opacity-50' : ''}`}>
              <div>
                <h3 className="font-bold text-lg">{quest.title}</h3>
                <p className="text-gray-400 text-sm">{quest.description}</p>
                <p className="text-indigo-400 text-sm mt-1">+{quest.xpReward} XP {quest.statReward && `· ${quest.statReward}`}</p>
              </div>
              {quest.status !== 'COMPLETED' && (
                <button
                  onClick={() => handleComplete(quest.id)}
                  className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded font-bold text-sm"
                >
                  Complete
                </button>
              )}
              {quest.status === 'COMPLETED' && (
                <span className="text-green-400 font-bold">✓ Done</span>
              )}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
