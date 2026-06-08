import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopNav from '../components/TopNav';
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, Search, Trash2 } from 'lucide-react';
import { searchCustomers } from '../features/orders/api/customersApi';
import { searchProducts } from '../features/orders/api/productsApi';
import { createOrder } from '../features/orders/api/ordersApi';
import './NewOrder-Modern.css';

export default function NewOrder({ setAuth }) {
  const [user] = useState(() => {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  });
  const [step, setStep] = useState(1);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientSearchText, setClientSearchText] = useState('');
  const [clientOptions, setClientOptions] = useState([]);
  const [productSearchText, setProductSearchText] = useState('');
  const [productOptions, setProductOptions] = useState([]);
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState('pedido');
  const [branch, setBranch] = useState('01');
  const [paymentCondition, setPaymentCondition] = useState('001');
  const [advancePaymentRaw, setAdvancePaymentRaw] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      if (clientSearchText.trim().length < 2) {
        setClientOptions([]);
        return;
      }

      try {
        const results = await searchCustomers(clientSearchText);
        if (!ignore) setClientOptions(results);
      } catch {
        if (!ignore) setError('Nao foi possivel buscar clientes.');
      }
    };

    const timer = setTimeout(load, 250);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [clientSearchText]);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      if (productSearchText.trim().length < 2) {
        setProductOptions([]);
        return;
      }

      try {
        const results = await searchProducts(productSearchText);
        if (!ignore) setProductOptions(results);
      } catch {
        if (!ignore) setError('Nao foi possivel buscar produtos.');
      }
    };

    const timer = setTimeout(load, 250);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [productSearchText]);

  const formatMoney = (val) => val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const advanceVal = parseFloat(advancePaymentRaw.replace(/\./g, '').replace(',', '.')) || 0;

  const totals = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const discount = cart.reduce((acc, item) => acc + ((item.price * item.qty) * (item.discount / 100)), 0);
    return { subtotal, discount, final: subtotal - discount };
  }, [cart]);

  const addProduct = (product) => {
    setCart(current => [
      ...current,
      {
        id: `${product.id}_${Date.now()}`,
        productId: product.id,
        code: product.code,
        name: product.name,
        price: product.price,
        qty: 1,
        discount: 0
      }
    ]);
    setProductSearchText('');
    setProductOptions([]);
  };

  const updateItem = (id, field, value) => {
    setCart(current => current.map(item => {
      if (item.id !== id) return item;
      let next = Number(value) || 0;
      if (field === 'qty' && next < 1) next = 1;
      if (field === 'discount') next = Math.min(100, Math.max(0, next));
      return { ...item, [field]: next };
    }));
  };

  const removeItem = (id) => {
    setCart(current => current.filter(item => item.id !== id));
  };

  const handleEmitOrder = async () => {
    if (!selectedClient) {
      setError('Selecione um cliente.');
      setStep(1);
      return;
    }

    if (cart.length === 0) {
      setError('Adicione pelo menos um item.');
      setStep(2);
      return;
    }

    setLoading(true);
    setError('');

    try {
      await createOrder({
        customerId: selectedClient.id,
        branch,
        type: orderType === 'orcamento' ? 0 : 1,
        paymentCondition,
        advancePayment: advanceVal,
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.qty,
          discountPercentage: item.discount
        }))
      });

      navigate('/pedidos');
    } catch (err) {
      setError(err.response?.data?.message || 'Nao foi possivel emitir o pedido.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="loading-screen">Carregando...</div>;

  return (
    <div className="hub-dashboard">
      <TopNav user={user} setAuth={setAuth} />

      <main className="hub-main-container">
        <div className="page-header-row">
          <h1>Novo Documento</h1>
        </div>

        <div className="wizard-container" style={{ width: '100%' }}>
          <div className="wizard-progress">
            <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
              <div className="step-circle">1</div>
              <span>Cabecalho</span>
            </div>
            <div className={`progress-line ${step >= 2 ? 'active' : ''}`}></div>
            <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
              <div className="step-circle">2</div>
              <span>Itens</span>
            </div>
            <div className={`progress-line ${step >= 3 ? 'active' : ''}`}></div>
            <div className={`progress-step ${step >= 3 ? 'active' : ''}`}>
              <div className="step-circle">3</div>
              <span>Finalizacao</span>
            </div>
          </div>

          {error && <div className="hub-error-toast" style={{ marginBottom: '1rem' }}>{error}</div>}

          <div className="hub-section wizard-body">
            {step === 1 && (
              <div className="wizard-step animate-fade-in">
                <div className="client-initial-search">
                  <h2>Para quem e este pedido?</h2>
                  <p className="step-subtitle">Busque o cliente cadastrado no backend.</p>

                  <div className="giant-search-box">
                    <Search size={24} className="icon" />
                    <input
                      type="text"
                      placeholder="Digite nome ou CNPJ..."
                      value={clientSearchText}
                      onChange={(e) => setClientSearchText(e.target.value)}
                    />
                  </div>

                  {clientOptions.length > 0 && (
                    <div style={{ marginTop: '1rem', background: 'var(--hub-light-surface)', border: '1px solid var(--hub-light-border)', borderRadius: '12px', overflow: 'hidden', textAlign: 'left' }}>
                      {clientOptions.map(client => (
                        <button
                          key={client.id}
                          type="button"
                          onClick={() => {
                            setSelectedClient(client);
                            setClientSearchText('');
                            setClientOptions([]);
                          }}
                          className="search-result-item"
                          style={{ width: '100%', padding: '1rem', border: 0, borderBottom: '1px solid var(--hub-light-border)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', background: 'transparent', textAlign: 'left' }}
                        >
                          <div>
                            <strong style={{ display: 'block', color: 'var(--text-light-pure)' }}>{client.name}</strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-light-muted)' }}>CNPJ: {client.cnpj} - {client.city}</span>
                          </div>
                          <span className="text-success" style={{ fontSize: '0.875rem' }}>Limite: R$ {formatMoney(client.creditLimit)}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedClient && (
                    <div className="selected-client-summary" style={{ marginTop: '1.5rem' }}>
                      <div className="client-info">
                        <strong>{selectedClient.name}</strong>
                        <span>CNPJ: {selectedClient.cnpj} - {selectedClient.city}</span>
                      </div>
                      <button className="btn-hub-text" onClick={() => setSelectedClient(null)}>Trocar Cliente</button>
                    </div>
                  )}
                </div>

                {selectedClient && (
                  <div className="header-setup-grid animate-fade-in" style={{ marginTop: '3rem' }}>
                    <div className="setup-card">
                      <div className="setup-header">
                        <FileText size={20} className="icon-hub" />
                        <h3>Tipo de Documento</h3>
                      </div>
                      <div className="radio-group-modern">
                        <label className={`radio-card ${orderType === 'orcamento' ? 'active' : ''}`}>
                          <input type="radio" name="type" value="orcamento" checked={orderType === 'orcamento'} onChange={(e) => setOrderType(e.target.value)} />
                          <div className="radio-content">
                            <strong>Orcamento</strong>
                            <span>Nao movimenta estoque</span>
                          </div>
                        </label>
                        <label className={`radio-card ${orderType === 'pedido' ? 'active' : ''}`}>
                          <input type="radio" name="type" value="pedido" checked={orderType === 'pedido'} onChange={(e) => setOrderType(e.target.value)} />
                          <div className="radio-content">
                            <strong>Pedido de Venda</strong>
                            <span>Faturamento real</span>
                          </div>
                        </label>
                      </div>
                    </div>
                    <div className="setup-card">
                      <div className="setup-header">
                        <h3>Filial de Faturamento</h3>
                      </div>
                      <select className="hub-select" value={branch} onChange={(e) => setBranch(e.target.value)}>
                        <option value="01">01 - Matriz</option>
                        <option value="02">02 - Filial Rio de Janeiro</option>
                        <option value="03">03 - Centro de Distribuicao</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="wizard-footer">
                  <div></div>
                  <button className="btn-hub-primary" onClick={() => setStep(2)} disabled={!selectedClient}>
                    Avancar para Itens <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="wizard-step animate-fade-in">
                <h2>2. Itens do Documento</h2>
                <p className="step-subtitle">Busque produtos cadastrados no backend.</p>

                <div className="giant-search-box" style={{ marginBottom: '1rem' }}>
                  <Search size={22} className="icon" />
                  <input
                    type="text"
                    placeholder="Buscar produto por nome ou codigo..."
                    value={productSearchText}
                    onChange={(e) => setProductSearchText(e.target.value)}
                  />
                </div>

                {productOptions.length > 0 && (
                  <div style={{ marginBottom: '1rem', background: 'var(--hub-light-surface)', border: '1px solid var(--hub-light-border)', borderRadius: '12px', overflow: 'hidden' }}>
                    {productOptions.map(product => (
                      <button
                        key={product.id}
                        type="button"
                        className="search-result-item"
                        onClick={() => addProduct(product)}
                        style={{ width: '100%', padding: '1rem', border: 0, borderBottom: '1px solid var(--hub-light-border)', display: 'flex', justifyContent: 'space-between', background: 'transparent', cursor: 'pointer', textAlign: 'left' }}
                      >
                        <span><strong>{product.name}</strong><br />{product.code}</span>
                        <strong>R$ {formatMoney(product.price)}</strong>
                      </button>
                    ))}
                  </div>
                )}

                <div className="cart-full-panel">
                  <div className="cart-list-header">
                    <div className="col-desc">Produto</div>
                    <div className="col-qtd">Qtd</div>
                    <div className="col-unit">V. Unitario</div>
                    <div className="col-desc-pct">Desc (%)</div>
                    <div className="col-total">Total</div>
                    <div className="col-action">Acoes</div>
                  </div>

                  <div className="cart-items-full-list">
                    {cart.length === 0 && (
                      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light-muted)' }}>
                        Nenhum item adicionado.
                      </div>
                    )}

                    {cart.map(item => {
                      const total = item.price * item.qty * (1 - item.discount / 100);
                      return (
                        <div className="cart-item-row" key={item.id}>
                          <div className="col-desc">
                            <strong>{item.name}</strong>
                            <span>Codigo: {item.code}</span>
                          </div>
                          <div className="col-qtd">
                            <input type="number" min="1" value={item.qty} className="hub-input-sm" onChange={(e) => updateItem(item.id, 'qty', e.target.value)} />
                          </div>
                          <div className="col-unit">
                            <input type="text" value={formatMoney(item.price)} disabled className="hub-input-sm disabled" />
                          </div>
                          <div className="col-desc-pct">
                            <input type="number" min="0" max="100" value={item.discount} className="hub-input-sm" onChange={(e) => updateItem(item.id, 'discount', e.target.value)} />
                          </div>
                          <div className="col-total">
                            <span className="item-row-total">{formatMoney(total)}</span>
                          </div>
                          <div className="col-action" style={{ display: 'flex', justifyContent: 'center' }}>
                            <button className="btn-remove-sm" onClick={() => removeItem(item.id)}>
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="cart-footer">
                    <div></div>
                    <div className="totals-block">
                      <div className="t-row"><span>Subtotal:</span><span>R$ {formatMoney(totals.subtotal)}</span></div>
                      <div className="t-row text-success"><span>Descontos:</span><span>- R$ {formatMoney(totals.discount)}</span></div>
                      <div className="t-row grand"><span>Total Final:</span><span>R$ {formatMoney(totals.final)}</span></div>
                    </div>
                  </div>
                </div>

                <div className="wizard-footer">
                  <button className="btn-hub-secondary" onClick={() => setStep(1)}><ArrowLeft size={18} /> Voltar</button>
                  <button className="btn-hub-primary" onClick={() => setStep(3)} disabled={cart.length === 0}>
                    Avancar para Pagamento <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="wizard-step animate-fade-in">
                <h2>3. Pagamento e Finalizacao</h2>
                <p className="step-subtitle">Confirme os dados antes de emitir.</p>

                <div className="summary-layout-modern">
                  <div className="summary-info-panel">
                    <div className="s-card">
                      <h3>Resumo</h3>
                      <ul>
                        <li><strong>Tipo:</strong> {orderType === 'orcamento' ? 'Orcamento' : 'Pedido de Venda'}</li>
                        <li><strong>Filial:</strong> {branch}</li>
                        <li><strong>Cliente:</strong> {selectedClient?.name}</li>
                        <li><strong>Itens:</strong> {cart.length}</li>
                        <li><strong>Total:</strong> R$ {formatMoney(totals.final)}</li>
                      </ul>
                    </div>
                  </div>

                  <div className="summary-action-panel">
                    <div className="payment-select-box">
                      <h3>Condicao de Pagamento</h3>
                      <select className="hub-select" value={paymentCondition} onChange={(e) => setPaymentCondition(e.target.value)}>
                        <option value="001">001 - Boleto Bancario</option>
                        <option value="002">002 - Pix a Vista</option>
                        <option value="003">003 - Cartao de Credito</option>
                      </select>
                      <label style={{ display: 'block', marginTop: '1rem' }}>Adiantamento</label>
                      <input className="hub-input-sm" value={advancePaymentRaw} onChange={(e) => setAdvancePaymentRaw(e.target.value)} placeholder="Ex: 500,00" />
                    </div>
                  </div>
                </div>

                <div className="wizard-footer">
                  <button className="btn-hub-secondary" onClick={() => setStep(2)}><ArrowLeft size={18} /> Voltar</button>
                  <button className="btn-hub-primary" style={{ padding: '1rem 3rem', fontSize: '1.125rem' }} onClick={handleEmitOrder} disabled={loading}>
                    <CheckCircle2 size={24} /> {loading ? 'Enviando...' : orderType === 'orcamento' ? 'Salvar Orcamento' : 'Emitir Pedido'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
