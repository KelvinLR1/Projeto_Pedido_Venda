import { useState, useEffect } from 'react';
import TopNav from '../components/TopNav';
import { Search, Filter, Download, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import './OrderList.css';

const MOCK_ORDERS = [
  { id: '1042', data: '02/06/2026', client: 'Tech Solutions LTDA', value: 'R$ 4.500,00', status: 'Aprovado' },
  { id: '1043', data: '02/06/2026', client: 'Mercado Central', value: 'R$ 1.250,50', status: 'Sincronizando' },
  { id: '1044', data: '01/06/2026', client: 'Construtora Alpha', value: 'R$ 12.890,00', status: 'Erro ERP' },
  { id: '1045', data: '01/06/2026', client: 'Papelaria Dois Irmãos', value: 'R$ 340,00', status: 'Aprovado' },
  { id: '1046', data: '31/05/2026', client: 'Livraria Cultura', value: 'R$ 2.100,00', status: 'Aprovado' },
];

export default function OrderList({ setAuth }) {
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    const stored = localStorage.getItem('custom_orders');
    const custom = stored ? JSON.parse(stored) : [];
    setOrders([...custom, ...MOCK_ORDERS]);
  }, []);

  if (!user) return <div className="loading-screen">Carregando...</div>;

  const getStatusIcon = (status) => {
    if (status === 'Aprovado') return <CheckCircle2 size={16} className="text-success" />;
    if (status === 'Sincronizando') return <Clock size={16} className="text-warning" />;
    return <AlertCircle size={16} className="text-danger" />;
  };

  const filteredOrders = orders.filter(o => 
    o.client.toLowerCase().includes(searchTerm.toLowerCase()) || 
    o.id.includes(searchTerm)
  );

  return (
    <div className="hub-dashboard">
      <TopNav user={user} setAuth={setAuth} />

      <main className="hub-main-container">
        <div className="page-header-row">
          <div>
            <h1>Pedidos de Venda</h1>
            <p className="page-subtitle">Gerencie e acompanhe todos os pedidos emitidos.</p>
          </div>
          <button className="btn-hub-secondary" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Download size={18} /> Exportar Relatório
          </button>
        </div>

        <div className="hub-section order-list-section">
          {/* Barra de Ferramentas / Filtros */}
          <div className="toolbar">
            <div className="search-bar-large">
              <Search size={20} className="search-icon" />
              <input 
                type="text" 
                placeholder="Buscar por cliente ou número do pedido..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="btn-filter">
              <Filter size={18} /> Filtros Avançados
            </button>
          </div>

          {/* Tabela de Pedidos */}
          <div className="table-responsive">
            <table className="hub-table full-width">
              <thead>
                <tr>
                  <th>Nº Pedido</th>
                  <th>Data Emissão</th>
                  <th>Cliente</th>
                  <th>Valor Total</th>
                  <th>Status ERP</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order, index) => (
                  <tr key={index}>
                    <td className="font-medium">#{order.id}</td>
                    <td>{order.data}</td>
                    <td>{order.client}</td>
                    <td className="font-medium">{order.value}</td>
                    <td>
                      <div className={`status-badge ${order.status.toLowerCase().replace(' ', '-')}`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </div>
                    </td>
                    <td>
                      <button className="btn-hub-text" style={{ padding: '0.5rem' }}>Visualizar</button>
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-light-muted)' }}>
                      Nenhum pedido encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="pagination-bar">
            <span>Mostrando {filteredOrders.length} de {MOCK_ORDERS.length} registros</span>
            <div className="pagination-controls">
              <button disabled>Anterior</button>
              <button className="active">1</button>
              <button>2</button>
              <button>Próxima</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
