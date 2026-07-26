import { useState } from 'react';

const classes = ['WARRIOR', 'MAGE', 'ROGUE'];

export default function CharacterCreate() {
  const [name, setName] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!name || !selectedClass) {
      setError('Name and class are required');
      return;
    }

    const token = localStorage.getItem('token');

    const res = await fetch('https://project-ascension.onrender.com/api/characters', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, characterClass: selectedClass }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Something went wrong');
      return;
    }

    window.location.href = '/character';
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="bg-gray-800 p-8 rounded-lg w-96">
        <h1 className="text-2xl font-bold mb-6 text-center">Create Character</h1>

        {error && <p className="text-red-400 mb-4">{error}</p>}

        <input
          type="text"
          placeholder="Character name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-gray-700 p-3 rounded mb-4 outline-none"
        />

        <div className="flex gap-3 mb-6">
          {classes.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedClass(c)}
              className={`flex-1 p-3 rounded font-bold ${
                selectedClass === c
                  ? 'bg-indigo-600'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          className="w-full bg-indigo-600 hover:bg-indigo-500 p-3 rounded font-bold"
        >
          Create
        </button>
      </div>
    </div>
  );
}
