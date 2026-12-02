import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { LayoutDashboard, Users, CloudSun, UserCircle, LogOut, Sun, Moon, Activity } from 'lucide-react';
import Home from './pages/Home/Home';
import Usuarios from './pages/Usuarios/Usuarios';
import Previsoes from './pages/Previsoes/Previsoes';
import Perfil from './pages/Perfil/Perfil';
import Pessoa from './pages/Pessoa/Pessoa';
import UsuarioEditar from './pages/UsuarioEditar/UsuarioEditar';
import Login from './pages/Login/Login';
import RotaProtegida from './components/RotaProtegida/RotaProtegida';
import RotaAdmin from './components/RotaAdmin/RotaAdmin';
import Avatar from './components/Avatar/Avatar';
import { useAuth } from './contexts/AuthContext';
import { ROTULOS_PAPEIS } from './config/papeis';

function App() {
  const [theme, setTheme] = useState('light');
  const { usuario, ehAdmin, sair } = useAuth();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const layout = (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={24} color="var(--primary-color)" />
            WEB III
          </div>
        </div>
        <Link to="/" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <LayoutDashboard size={20} />
          Timeline
        </Link>
        {ehAdmin && (
          <Link to="/usuarios" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={20} />
            Usuários
          </Link>
        )}
        <Link to="/previsoes" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CloudSun size={20} />
          Previsão do Tempo
        </Link>
        <Link to="/perfil" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <UserCircle size={20} />
          Meu Perfil
        </Link>
        <Link to="/login" onClick={sair} className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'auto', marginBottom: '1rem' }}>
          <LogOut size={20} />
          Sair
        </Link>
      </aside>

      <div className="right-area">
        <nav className="top-navbar">
          <div className="navbar-right">
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {theme === 'light' ? (
                <><Moon size={18} /></>
              ) : (
                <><Sun size={18} /></>
              )}
            </button>
            <Link to="/perfil" className="user-profile">
              <Avatar nome={usuario?.nome} foto={usuario?.foto} tamanho={28} />
              {usuario?.nome}
              {usuario?.papel && <span className="papel-badge">{ROTULOS_PAPEIS[usuario.papel]}</span>}
            </Link>
          </div>
        </nav>

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/usuarios" element={<RotaAdmin><Usuarios /></RotaAdmin>} />
            <Route path="/usuarios/novo" element={<RotaAdmin><UsuarioEditar /></RotaAdmin>} />
            <Route path="/usuarios/:id/editar" element={<RotaAdmin><UsuarioEditar /></RotaAdmin>} />
            <Route path="/pessoas/:id" element={<Pessoa />} />
            <Route path="/previsoes" element={<Previsoes />} />
            <Route path="/perfil" element={<Perfil />} />
          </Routes>
        </main>
      </div>
    </div>
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<RotaProtegida>{layout}</RotaProtegida>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;