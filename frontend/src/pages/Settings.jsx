import { useState, useEffect } from 'react';
import TopNav from '../components/TopNav';
import { Settings2, Save, Link2, Key, CheckCircle2 } from 'lucide-react';
import './Settings.css';

export default function Settings({ setAuth }) {
  const [user, setUser] = useState(null);
  const [apiUrl, setApiUrl] = useState('https://api.erp-cliente.com.br/v1');
  const [apiToken, setApiToken] = useState('************************');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (!user) return <div className="loading-screen">Carregando...</div>;

  return (
    <div className="hub-dashboard">
      <TopNav user={user} setAuth={setAuth} />

      <main className="hub-main-container">
        <div className="page-header-row">
          <div>
            <h1>Configurações do Sistema</h1>
            <p className="page-subtitle">Gerencie as integrações e parâmetros da {user.tenant}.</p>
          </div>
        </div>

        <div className="settings-layout">
          {/* Menu Lateral de Configurações */}
          <aside className="settings-sidebar">
            <nav className="settings-nav">
              <a href="#" className="active"><Settings2 size={18} /> Integração ERP</a>
              <a href="#">Perfil da Empresa</a>
              <a href="#">Usuários</a>
              <a href="#">Permissões</a>
            </nav>
          </aside>

          {/* Área Principal de Configurações */}
          <div className="settings-content hub-section">
            <div className="hub-section-header" style={{ marginBottom: '2rem' }}>
              <h2>Conexão com o ERP</h2>
            </div>
            
            <form onSubmit={handleSave} className="settings-form">
              <div className="settings-group">
                <label>URL Base da API</label>
                <div className="input-with-icon-settings">
                  <Link2 size={18} className="icon" />
                  <input 
                    type="url" 
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                    required
                  />
                </div>
                <span className="input-help">O endereço principal onde o portal enviará os pedidos.</span>
              </div>

              <div className="settings-group">
                <label>Token de Acesso (Bearer Token)</label>
                <div className="input-with-icon-settings">
                  <Key size={18} className="icon" />
                  <input 
                    type="text" 
                    value={apiToken}
                    onChange={(e) => setApiToken(e.target.value)}
                    required
                  />
                </div>
                <span className="input-help">A chave de segurança fornecida pelo seu ERP. Mantenha em segredo.</span>
              </div>

              <div className="settings-actions">
                <button type="button" className="btn-hub-secondary">Testar Conexão</button>
                <button type="submit" className="btn-hub-primary" style={{ padding: '0.75rem 2rem' }}>
                  <Save size={18} /> Salvar Alterações
                </button>
              </div>

              {saved && (
                <div className="toast-success animate-fade-in">
                  <CheckCircle2 size={18} /> Configurações salvas com sucesso!
                </div>
              )}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
