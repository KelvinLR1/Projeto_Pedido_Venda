import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Box, CheckCircle2, Clock, Plus, TrendingUp, Users } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import TopNav from '../components/TopNav';
import { getOrders } from '../features/orders/api/ordersApi';
import './Dashboard.css';

const salesData = [
  { name: 'Seg', total: 4000 },
  { name: 'Ter', total: 3000 },
  { name: 'Qua', total: 5000 },
  { name: 'Qui', total: 2780 },
  { name: 'Sex', total: 8900 },
  { name: 'Sab', total: 2390 },
  { name: 'Dom', total: 3490 },
];

export default function Dashboard({ setAuth }) {
  const [user] = useState(() => {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  });
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await getOrders();
        setOrders(data.slice(0, 4));
      } catch {
        setOrders([]);
      }
    };

    loadOrders();
  }, []);

  const getStatusIcon = (status) => {
    if (status === 'Sincronizado') return <CheckCircle2 size={16} className="text-success" />;
    if (status === 'Sincronizando' || status === 'Rascunho') return <Clock size={16} className="text-warning" />;
    return <AlertCircle size={16} className="text-danger" />;
  };

  const formatMoney = (value) => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  if (!user) return <div className="loading-screen">Carregando Hub Softwares...</div>;

  return (
    <div className="hub-dashboard">
      <TopNav user={user} setAuth={setAuth} />

      <main className="hub-main-container">
        <div className="dashboard-grid">
          <div className="dashboard-content-left">
            <div className="hub-metrics-row">
              <div className="hub-metric-card">
                <div className="metric-icon-wrapper red-tint"><TrendingUp size={24} /></div>
                <div>
                  <span className="hub-metric-title">Vendas Hoje</span>
                  <span className="hub-metric-value">{formatMoney(orders.reduce((sum, order) => sum + Number(order.finalTotal || 0), 0))}</span>
                </div>
              </div>
              <div className="hub-metric-card">
                <div className="metric-icon-wrapper blue-tint"><Box size={24} /></div>
                <div>
                  <span className="hub-metric-title">Pedidos Emitidos</span>
                  <span className="hub-metric-value">{orders.length}</span>
                </div>
              </div>
              <div className="hub-metric-card">
                <div className="metric-icon-wrapper gray-tint"><Users size={24} /></div>
                <div>
                  <span className="hub-metric-title">Clientes Recentes</span>
                  <span className="hub-metric-value">{new Set(orders.map(order => order.customer?.id).filter(Boolean)).size}</span>
                </div>
              </div>
            </div>

            <div className="hub-section">
              <div className="hub-section-header">
                <h2>Performance de Vendas</h2>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={salesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#D2232A" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#D2232A" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(value) => `R$ ${value}`} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                    <Area type="monotone" dataKey="total" stroke="#D2232A" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="hub-section">
              <div className="hub-section-header">
                <h2>Ultimos Pedidos Processados</h2>
                <button className="btn-hub-text" onClick={() => navigate('/pedidos')}>Ver todos os pedidos</button>
              </div>
              <div className="table-responsive">
                <table className="hub-table">
                  <thead>
                    <tr>
                      <th>Pedido</th>
                      <th>Cliente</th>
                      <th>Valor</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td className="font-medium">#{order.id}</td>
                        <td>{order.customer?.name || '-'}</td>
                        <td className="font-medium">{formatMoney(order.finalTotal)}</td>
                        <td>
                          <div className={`status-badge ${String(order.status).toLowerCase()}`}>
                            {getStatusIcon(order.status)}
                            {order.status}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light-muted)' }}>
                          Nenhum pedido emitido ainda.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="dashboard-content-right">
            <div className="hub-section action-panel">
              <h3>Acoes Rapidas</h3>
              <p className="panel-subtitle">O que voce deseja fazer agora?</p>

              <div className="action-buttons-list">
                <button className="action-btn-large" onClick={() => navigate('/novo-pedido')}>
                  <div className="action-icon bg-red"><Plus size={20} /></div>
                  <div className="action-text">
                    <strong>Novo Pedido</strong>
                    <span>Iniciar emissao de venda</span>
                  </div>
                </button>

                <button className="action-btn-large" onClick={() => navigate('/pedidos')}>
                  <div className="action-icon bg-blue"><Box size={20} /></div>
                  <div className="action-text">
                    <strong>Consultar Pedidos</strong>
                    <span>Acompanhar documentos emitidos</span>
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
                  <span>Integracao:</span>
                  <strong>Homologacao</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
