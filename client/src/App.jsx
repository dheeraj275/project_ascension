import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import CharacterCreate from './pages/CharacterCreate';
import CharacterProfile from './pages/CharacterProfile';
import Quests from './pages/Quests';
import Dashboard from './pages/Dashboard';
import Boss from './pages/Boss';
import Navbar from './components/Navbar';

function Layout() {
  const location = useLocation();
  const hideNav = ['/', '/register', '/create-character'].includes(location.pathname);

  return (
    <>
      {!hideNav && <Navbar />}
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/create-character" element={<CharacterCreate />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/character" element={<CharacterProfile />} />
        <Route path="/quests" element={<Quests />} />
        <Route path="/boss" element={<Boss />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
