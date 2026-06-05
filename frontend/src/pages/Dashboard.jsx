import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Box, TrendingUp, Users, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import TopNav from '../components/TopNav';
import './Dashboard.css';

// Dados Fakes para o Gráfico
const salesData = [
  { name: 'Seg', total: 4000 },
  { name: 'Ter', total: 3000 },
  { name: 'Qua', total: 5000 },
  { name: 'Qui', total: 2780 },
  { name: 'Sex', total: 8900 },
  { name: 'Sáb', total: 2390 },
  { name: 'Dom', total: 3490 },
];

// Dados Fakes para Tabela
const recentOrders = [
  { id: '1042', client: 'Tech Solutions LTDA', value: 'R$ 4.500,00', status: 'Aprovado' },
  { id: '1043', client: 'Mercado Central', value: 'R$ 1.250,50', status: 'Sincronizando' },
  { id: '1044', client: 'Construtora Alpha', value: 'R$ 12.890,00', status: 'Erro ERP' },
  { id: '1045', client: 'Papelaria Dois Irmãos', value: 'R$ 340,00', status: 'Aprovado' },
];

export default function Dashboard({ setAuth }) {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    const stored = localStorage.getItem('custom_orders');
    const custom = stored ? JSON.parse(stored) : [];
    setOrders([...custom, ...recentOrders]);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth(false);
  };

  const getStatusIcon = (status) => {
    if (status === 'Aprovado') return <CheckCircle2 size={16} className="text-success" />;
    if (status === 'Sincronizando') return <Clock size={16} className="text-warning" />;
    return <AlertCircle size={16} className="text-danger" />;
  };

  if (!user) return <div className="loading-screen">Carregando Hub Softwares...</div>;

  return (
    <div className="hub-dashboard">
      <TopNav user={user} setAuth={setAuth} />

      <main className="hub-main-container">
        <div className="dashboard-grid">
          
          {/* Lado Esquerdo - Maior (Gráfico e Tabela) */}
          <div className="dashboard-content-left">
            <div className="hub-metrics-row">
              <div className="hub-metric-card">
                <div className="metric-icon-wrapper red-tint">
                  <TrendingUp size={24} />
                </div>
                <div>
                  <span className="hub-metric-title">Vendas (Hoje)</span>
                  <span className="hub-metric-value">R$ 14.230,50</span>
                </div>
              </div>
              <div className="hub-metric-card">
                <div className="metric-icon-wrapper blue-tint">
                  <Box size={24} />
                </div>
                <div>
                  <span className="hub-metric-title">Pedidos Emitidos</span>
                  <span className="hub-metric-value">42</span>
                </div>
              </div>
              <div className="hub-metric-card">
                <div className="metric-icon-wrapper gray-tint">
                  <Users size={24} />
                </div>
                <div>
                  <span className="hub-metric-title">Novos Clientes</span>
                  <span className="hub-metric-value">4</span>
                </div>
              </div>
            </div>

            <div className="hub-section">
              <div className="hub-section-header">
                <h2>Performance de Vendas (Semana)</h2>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={salesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#D2232A" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#D2232A" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(value) => `R$ ${value}`} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                    <Area type="monotone" dataKey="total" stroke="#D2232A" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="hub-section">
              <div className="hub-section-header">
                <h2>Últimos Pedidos Processados</h2>
                <button className="btn-hub-text" onClick={() => navigate('/pedidos')}>Ver todos os pedidos</button>
              </div>
              <div className="table-responsive">
                <table className="hub-table">
                  <thead>
                    <tr>
                      <th>Pedido</th>
                      <th>Cliente</th>
                      <th>Valor</th>
                      <th>Status ERP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order, index) => (
                      <tr key={index}>
                        <td className="font-medium">#{order.id}</td>
                        <td>{order.client}</td>
                        <td className="font-medium">{order.value}</td>
                        <td>
                          <div className={`status-badge ${order.status.toLowerCase().replace(' ', '-')}`}>
                            {getStatusIcon(order.status)}
                            {order.status}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Lado Direito - Menor (Ações Rápidas) */}
          <div className="dashboard-content-right">
            <div className="hub-section action-panel">
              <h3>Ações Rápidas</h3>
              <p className="panel-subtitle">O que você deseja fazer agora?</p>
              
              <div className="action-buttons-list">
                <button className="action-btn-large" onClick={() => navigate('/novo-pedido')}>
                  <div className="action-icon bg-red"><Plus size={20} /></div>
                  <div className="action-text">
                    <strong>Novo Pedido</strong>
                    <span>Iniciar emissão de venda</span>
                  </div>
                </button>
                
                <button className="action-btn-large" onClick={() => alert('Integração com ERP: funcionalidade de cadastro de clientes em homologação.')}>
                  <div className="action-icon bg-blue"><Users size={20} /></div>
                  <div className="action-text">
                    <strong>Cadastrar Cliente</strong>
                    <span>Adicionar novo CNPJ/CPF</span>
                  </div>
                </button>
                
                <button className="action-btn-large" onClick={() => alert('Integração com ERP: consulta de estoque em tempo real em homologação.')}>
                  <div className="action-icon bg-gray"><Box size={20} /></div>
                  <div className="action-text">
                    <strong>Consultar Estoque</strong>
                    <span>Verificar disponibilidade</span>
                  </div>
                </button>
              </div>
            </div>

            <div className="hub-section sync-panel">
              <div className="sync-header">
                <h3>Status do ERP</h3>
                <div className="ping-dot"></div>
              </div>
              <div className="sync-stats">
                <div className="sync-row">
                  <span>Última Sincronização:</span>
                  <strong>Há 2 minutos</strong>
                </div>
                <div className="sync-row">
                  <span>Ping:</span>
                  <strong>14ms</strong>
                </div>
              </div>
              <button className="btn-hub-secondary" style={{width: '100%', marginTop: '1rem', fontSize: '0.875rem'}}>
                Forçar Sincronização
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
