import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Plus, Box } from 'lucide-react';

export default function TopNav({ user, setAuth }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth(false);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <header className="hub-top-nav">
      <div className="hub-nav-container">
        <Link to="/" className="hub-nav-brand" style={{textDecoration: 'none'}}>
          <Box size={24} color="#D2232A" />
          <span className="hub-brand-name">HUB</span>
          <span className="hub-tenant-badge">{user.tenant}</span>
        </Link>
        
        <nav className="hub-nav-links">
          <Link to="/" className={isActive('/')}>Visão Geral</Link>
          <Link to="/pedidos" className={isActive('/pedidos')}>Pedidos de Venda</Link>
          {user.role === 'Admin' && (
            <Link to="/configuracoes" className={isActive('/configuracoes')}>Ajustes ERP</Link>
          )}
        </nav>
        
        <div className="hub-nav-actions">
          <div className="hub-user-greeting">Olá, {user.nome.split(' ')[0]}</div>
          <Link to="/novo-pedido" style={{textDecoration: 'none'}}>
            <button className="btn-hub-primary" style={{ padding: '0.6rem 1.25rem' }}>
              <Plus size={18} /> Novo Pedido
            </button>
          </Link>
          <button className="hub-btn-icon" onClick={handleLogout} title="Encerrar Sessão">
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
