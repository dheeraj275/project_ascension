import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    navigate('/');
  };

  return (
    <nav className="bg-gray-800 border-b border-gray-700 px-8 py-4 flex justify-between items-center">
      <span
        onClick={() => navigate('/dashboard')}
        className="text-indigo-400 font-bold text-xl tracking-widest cursor-pointer"
      >
        ⚔ ASCENSION
      </span>
      <div className="flex gap-6">
        <button onClick={() => navigate('/dashboard')} className="text-gray-300 hover:text-white">
          Dashboard
        </button>
        <button onClick={() => navigate('/character')} className="text-gray-300 hover:text-white">
          Character
        </button>
        <button onClick={() => navigate('/quests')} className="text-gray-300 hover:text-white">
          Quests
        </button>
        <button onClick={() => navigate('/boss')} className="text-gray-300 hover:text-white">
          Boss
        </button>
        <button onClick={handleLogout} className="text-red-400 hover:text-red-300">
          Logout
        </button>
      </div>
    </nav>
  );
}
