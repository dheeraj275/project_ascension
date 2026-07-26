import { useEffect, useState } from 'react';

const DIFFICULTIES = ['E', 'D', 'C', 'B', 'A', 'S'];

export default function Boss() {
  const [boss, setBoss] = useState(null);
  const [characterId, setCharacterId] = useState('');
  const [form, setForm] = useState({ name: '', description: '', difficulty: 'E', timeLimitHrs: 24, xpReward: '' });
  const [error, setError] = useState('');
  const [result, setResult] = useState('');

  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchData = async () => {
      const charRes = await fetch(`https://project-ascension.onrender.com/api/characters/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const charData = await charRes.json();
      setCharacterId(charData.id);

      const bossRes = await fetch(`https://project-ascension.onrender.com/api/boss/${charData.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (bossRes.ok) {
        const bossData = await bossRes.json();
        setBoss(bossData);
      }
    };
    fetchData();
  }, []);

  const handleCreate = async () => {
    if (!form.name || !form.description || !form.xpReward) {
      setError('All fields are required');
      return;
    }

    const res = await fetch('https://project-ascension.onrender.com/api/boss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...form, characterId }),
    });

    const data = await res.json();
    if (!res.ok) { setError(data.error || 'Failed to create boss'); return; }
    setBoss(data);
    setError('');
  };

  const handleDefeat = async () => {
    const res = await fetch(`https://project-ascension.onrender.com/api/boss/${boss.id}/defeat`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (data.gmNarration && data.gmNarration !== 'The Game Master is silent...') {
      alert(`📜 Game Master:\n\n${data.gmNarration}${data.leveled ? '\n\n⚔ LEVEL UP!' : ''}`);
    } else if (data.leveled) {
      alert('⚔ LEVEL UP! You have grown stronger.');
    }

    setBoss({ ...boss, status: 'DEFEATED' });
    setResult('⚔ BOSS DEFEATED!');
  };

  const difficultyColor = {
    E: 'text-gray-400', D: 'text-green-400', C: 'text-blue-400',
    B: 'text-purple-400', A: 'text-orange-400', S: 'text-red-400',
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Boss Battle</h1>

        {result && (
          <div className="bg-indigo-900 border border-indigo-500 rounded-lg p-4 mb-6 text-center font-bold text-lg">
            {result}
          </div>
        )}

        {!boss ? (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Summon a Boss</h2>
            {error && <p className="text-red-400 mb-3">{error}</p>}
            <input
              type="text" placeholder="Boss Name" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-gray-700 p-3 rounded mb-3 outline-none"
            />
            <input
              type="text" placeholder="Description" value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-gray-700 p-3 rounded mb-3 outline-none"
            />
            <div className="flex gap-3 mb-3">
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="w-full bg-gray-700 p-3 rounded outline-none"
              >
                {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <input
                type="number" placeholder="Time Limit (hrs)" value={form.timeLimitHrs}
                onChange={(e) => setForm({ ...form, timeLimitHrs: e.target.value })}
                className="w-full bg-gray-700 p-3 rounded outline-none"
              />
              <input
                type="number" placeholder="XP Reward" value={form.xpReward}
                onChange={(e) => setForm({ ...form, xpReward: e.target.value })}
                className="w-full bg-gray-700 p-3 rounded outline-none"
              />
            </div>
            <button onClick={handleCreate} className="w-full bg-red-700 hover:bg-red-600 p-3 rounded font-bold">
              Summon Boss
            </button>
          </div>
        ) : (
          <div className="bg-gray-800 rounded-lg p-8 text-center">
            <p className={`text-6xl font-black mb-2 ${difficultyColor[boss.difficulty]}`}>
              {boss.difficulty}
            </p>
            <h2 className="text-3xl font-bold mb-2">{boss.name}</h2>
            <p className="text-gray-400 mb-6">{boss.description}</p>
            <p className="text-indigo-400 font-bold mb-8">+{boss.xpReward} XP · {boss.timeLimitHrs}hr limit</p>

            {boss.status !== 'DEFEATED' ? (
              <button onClick={handleDefeat} className="bg-red-700 hover:bg-red-600 px-8 py-4 rounded-lg font-bold text-xl">
                ⚔ Defeat Boss
              </button>
            ) : (
              <p className="text-green-400 font-bold text-xl">✓ Boss Defeated</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
