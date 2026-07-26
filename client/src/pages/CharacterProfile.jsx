import { useEffect, useState } from 'react';

export default function CharacterProfile() {
  const [character, setCharacter] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCharacter = async () => {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');

      // First get character id by userId
      const res = await fetch(`https://project-ascension.onrender.com/api/characters/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to load character');
        return;
      }

      setCharacter(data);
    };

    fetchCharacter();
  }, []);

  if (error) return (
    <div className="min-h-screen bg-gray-900 text-red-400 flex items-center justify-center">
      {error}
    </div>
  );

  if (!character) return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      Loading...
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">

        {/* Character Header */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h1 className="text-3xl font-bold">{character.name}</h1>
          <p className="text-indigo-400 font-semibold mt-1">{character.class}</p>
          <p className="text-gray-400 mt-1">Level {character.level}</p>

          {/* XP Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span>XP</span>
              <span>{character.totalXp} / {character.level * 100}</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div
                className="bg-indigo-500 h-3 rounded-full"
                style={{ width: `${Math.min((character.totalXp / (character.level * 100)) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Stats</h2>
          <div className="grid grid-cols-5 gap-4">
            {character.stats.map((stat) => (
              <div key={stat.id} className="bg-gray-700 rounded-lg p-4 text-center">
                <p className="text-indigo-400 font-bold text-lg">{stat.type}</p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
