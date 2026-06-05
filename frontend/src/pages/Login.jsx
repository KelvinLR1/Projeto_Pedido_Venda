import { useState } from 'react';
import axios from 'axios';
import { ArrowRight, ShieldCheck, Box } from 'lucide-react';
import './Login.css';

export default function Login({ setAuth }) {
  const [codigoEmpresa, setCodigoEmpresa] = useState('');
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await axios.post('/api/auth/login', {
        codigoEmpresa,
        login,
        senha
      });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      setAuth(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Falha na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hub-login-layout">
      {/* Background Exclusivo Hub Softwares */}
      <div className="hub-login-background">
        <div className="glow-orb red"></div>
        <div className="glow-orb blue"></div>
        <div className="grid-overlay"></div>
      </div>

      <div className="hub-login-content">
        <div className="hub-login-card">
          <div className="hub-login-header">
            <div className="hub-logo-container">
              <Box size={32} color="#D2232A" />
              <span className="hub-logo-text">HUB</span>
            </div>
            <h2>Portal de Pedidos</h2>
            <p>Gerencie operações de venda com alta performance.</p>
          </div>

          <form onSubmit={handleLogin} className="hub-login-form">
            {error && (
              <div className="hub-error-toast">
                <ShieldCheck size={18} />
                <span>{error}</span>
              </div>
            )}
            
            <div className="hub-input-wrapper">
              <label>Identificador de Empresa</label>
              <input 
                type="text" 
                placeholder="EX: DEMO" 
                value={codigoEmpresa} 
                onChange={(e) => setCodigoEmpresa(e.target.value)}
                required 
                className="hub-input uppercase"
              />
            </div>
            
            <div className="hub-input-wrapper">
              <label>Nome de Usuário</label>
              <input 
                type="text" 
                placeholder="Ex: admin" 
                value={login} 
                onChange={(e) => setLogin(e.target.value)}
                required 
                className="hub-input"
              />
            </div>
            
            <div className="hub-input-wrapper">
              <label>Senha Segura</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={senha} 
                onChange={(e) => setSenha(e.target.value)}
                required 
                className="hub-input"
              />
            </div>

            <button type="submit" className="btn-hub-primary" disabled={loading} style={{ width: '100%', marginTop: '1rem' }}>
              {loading ? 'Validando...' : 'Acessar Sistema'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>
          
          <div className="hub-login-footer">
            Powered by Hub Softwares © {new Date().getFullYear()}
          </div>
        </div>
      </div>
    </div>
  );
}
