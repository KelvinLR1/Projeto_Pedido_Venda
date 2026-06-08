import { useEffect, useMemo, useState } from 'react';
import TopNav from '../components/TopNav';
import { AlertCircle, CheckCircle2, Clock, Download, Filter, Search } from 'lucide-react';
import { getOrders } from '../features/orders/api/ordersApi';
import './OrderList.css';

export default function OrderList({ setAuth }) {
  const [user] = useState(() => {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await getOrders();
        setOrders(data);
      } catch {
        setError('Nao foi possivel carregar os pedidos.');
      }
    };

    loadOrders();
  }, []);

  const formatMoney = (val) => Number(val || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const formatDate = (val) => val ? new Date(val).toLocaleDateString('pt-BR') : '-';

  const getStatusIcon = (status) => {
    if (status === 'Sincronizado') return <CheckCircle2 size={16} className="text-success" />;
    if (status === 'Sincronizando' || status === 'Rascunho') return <Clock size={16} className="text-warning" />;
    return <AlertCircle size={16} className="text-danger" />;
  };

  const filteredOrders = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return orders.filter(order => {
      const client = order.customer?.name?.toLowerCase() || '';
      return client.includes(term) || String(order.id).includes(term);
    });
  }, [orders, searchTerm]);

  if (!user) return <div className="loading-screen">Carregando...</div>;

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
            <Download size={18} /> Exportar Relatorio
          </button>
        </div>

        {error && <div className="hub-error-toast" style={{ marginBottom: '1rem' }}>{error}</div>}

        <div className="hub-section order-list-section">
          <div className="toolbar">
            <div className="search-bar-large">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                placeholder="Buscar por cliente ou numero do pedido..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="btn-filter">
              <Filter size={18} /> Filtros
            </button>
          </div>

          <div className="table-responsive">
            <table className="hub-table full-width">
              <thead>
                <tr>
                  <th>No Pedido</th>
                  <th>Data Emissao</th>
                  <th>Cliente</th>
                  <th>Valor Total</th>
                  <th>Status</th>
                  <th>Acoes</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order.id}>
                    <td className="font-medium">#{order.id}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{order.customer?.name || '-'}</td>
                    <td className="font-medium">{formatMoney(order.finalTotal)}</td>
                    <td>
                      <div className={`status-badge ${String(order.status).toLowerCase()}`}>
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
            <span>Mostrando {filteredOrders.length} de {orders.length} registros</span>
          </div>
        </div>
      </main>
    </div>
  );
}
