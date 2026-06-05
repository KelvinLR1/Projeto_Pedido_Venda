import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopNav from '../components/TopNav';
import { Search, UserPlus, CheckCircle2, ArrowRight, ArrowLeft, Building2, FileText, History, Trash2, Plus, Percent, X, SearchCode } from 'lucide-react';
import './NewOrder.css';

// Mock Database Imports
import { mockClients, mockProducts, mockHistory } from '../data/mockDatabase';

export default function NewOrder({ setAuth }) {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  
  // ==========================================
  // STATE: Passo 1 - Cabeçalho
  // ==========================================
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientSearchText, setClientSearchText] = useState('');
  const [orderType, setOrderType] = useState('pedido');
  const [branch, setBranch] = useState('01');

  // Computed: Clientes filtrados
  const filteredClients = clientSearchText.trim() === '' 
    ? [] 
    : mockClients.filter(c => 
        c.name.toLowerCase().includes(clientSearchText.toLowerCase()) || 
        c.cnpj.includes(clientSearchText)
      );

  // ==========================================
  // STATE: Passo 2 - Itens (Multi-line Grid)
  // ==========================================
  // cart pode conter itens normais ou itens "em rascunho" (isDraft: true)
  const [cart, setCart] = useState([]); 
  
  // Modal de Histórico
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selectedHistoryItems, setSelectedHistoryItems] = useState([]);

  // Computed: Histórico do cliente logado
  const clientHistory = selectedClient ? (mockHistory[selectedClient.id] || []) : [];

  // ==========================================
  // STATE: Passo 3 - Pagamento
  // ==========================================
  const [paymentCondition, setPaymentCondition] = useState('001');
  const [advancePaymentRaw, setAdvancePaymentRaw] = useState('');
  const [isNotesOpen, setIsNotesOpen] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleEmitOrder = () => {
    if (!selectedClient) {
      alert('Por favor, selecione um cliente.');
      return;
    }
    if (confirmedItems.length === 0) {
      alert('Por favor, adicione pelo menos um item ao pedido.');
      return;
    }

    const stored = localStorage.getItem('custom_orders');
    const custom = stored ? JSON.parse(stored) : [];
    
    const today = new Date();
    const formattedDate = String(today.getDate()).padStart(2, '0') + '/' + 
                          String(today.getMonth() + 1).padStart(2, '0') + '/' + 
                          today.getFullYear();

    const newOrderObj = {
      id: String(1047 + custom.length),
      data: formattedDate,
      client: selectedClient.name,
      value: `R$ ${formatMoney(totalFinal)}`,
      status: orderType === 'orcamento' ? 'Orçamento' : 'Sincronizando'
    };

    custom.unshift(newOrderObj);
    localStorage.setItem('custom_orders', JSON.stringify(custom));

    alert(orderType === 'orcamento' ? 'Orçamento salvo com sucesso!' : 'Pedido de venda emitido e em processo de sincronização com o ERP!');
    navigate('/pedidos');
  };

  if (!user) return <div className="loading-screen">Carregando...</div>;

  // ==========================================
  // FUNÇÕES DE CARRINHO MULTI-LINHAS
  // ==========================================
  
  const addDraftRow = () => {
    setCart([...cart, { 
      id: 'draft_' + Date.now(), 
      isDraft: true, 
      searchText: '', 
      selectedProduct: null, 
      qty: 1, 
      discount: 0 
    }]);
  };

  const updateDraftSearch = (draftId, text) => {
    setCart(cart.map(item => item.id === draftId ? { ...item, searchText: text } : item));
  };

  const selectDraftProduct = (draftId, product) => {
    setCart(cart.map(item => item.id === draftId ? { 
      ...item, 
      selectedProduct: product,
      searchText: '' // limpa busca
    } : item));
  };

  const confirmDraftRow = (draftId) => {
    setCart(cart.map(item => {
      if (item.id === draftId && item.selectedProduct) {
        return {
          id: item.selectedProduct.id + '_' + Date.now(), // ID real ou pseudo
          code: item.selectedProduct.code,
          name: item.selectedProduct.name,
          price: item.selectedProduct.price,
          qty: item.qty,
          discount: item.discount,
          fromHistory: false,
          isDraft: false
        };
      }
      return item;
    }));
  };

  const updateCartItem = (id, field, value) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        let finalVal = field === 'searchText' ? value : parseFloat(value) || 0;
        if (field === 'qty' && finalVal < 1) finalVal = 1;
        if (field === 'discount' && finalVal < 0) finalVal = 0;
        if (field === 'discount' && finalVal > 100) finalVal = 100;
        return { ...item, [field]: finalVal };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(i => i.id !== id));
  };

  const importFromHistory = () => {
    const itemsToImport = clientHistory.filter(h => selectedHistoryItems.includes(h.id));
    
    let newCart = [...cart];
    itemsToImport.forEach(hi => {
      const prodDb = mockProducts.find(p => p.id === hi.productId);
      if (prodDb) {
        newCart.push({
          id: prodDb.id + '_hist_' + Date.now(),
          code: prodDb.code,
          name: prodDb.name,
          price: prodDb.price,
          qty: hi.oldQty,
          discount: hi.oldDiscount,
          fromHistory: true,
          isDraft: false
        });
      }
    });

    setCart(newCart);
    setIsHistoryOpen(false);
    setSelectedHistoryItems([]);
  };

  // ==========================================
  // CÁLCULOS TOTAIS (Ignora drafts)
  // ==========================================
  const formatMoney = (val) => val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const calculateRowTotal = (item) => {
    const basePrice = item.isDraft ? (item.selectedProduct ? item.selectedProduct.price : 0) : item.price;
    const sub = basePrice * item.qty;
    const desc = sub * (item.discount / 100);
    return sub - desc;
  };

  // Soma apenas itens confirmados
  const confirmedItems = cart.filter(i => !i.isDraft);
  const subtotalItens = confirmedItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const totalDescontosItens = confirmedItems.reduce((acc, item) => acc + ((item.price * item.qty) * (item.discount / 100)), 0);
  const totalFinal = subtotalItens - totalDescontosItens;

  // ==========================================
  // CÁLCULOS PARCELAS (Passo 3)
  // ==========================================
  const advanceVal = parseFloat(advancePaymentRaw.replace(/\./g, '').replace(',', '.')) || 0;
  const saldoParcelar = Math.max(0, totalFinal - advanceVal);
  const parcelaValue = saldoParcelar / 3;

  // ==========================================
  // RENDERIZAÇÕES
  // ==========================================

  const renderStep1 = () => (
    <div className="wizard-step animate-fade-in">
      {!selectedClient && (
        <div className="client-initial-search">
          <h2>Para quem é este pedido?</h2>
          <p className="step-subtitle">Comece buscando ou cadastrando o cliente.</p>
          
          <div className="giant-search-box">
            <Search size={24} className="icon" />
            <input 
              type="text" 
              placeholder="Digite o nome ou CNPJ (ex: padaria, tech)..." 
              autoFocus
              value={clientSearchText}
              onChange={(e) => setClientSearchText(e.target.value)}
            />
            <button className="btn-hub-primary" onClick={() => {
              if (filteredClients.length > 0) setSelectedClient(filteredClients[0]);
            }}>
              Buscar
            </button>
          </div>

          {filteredClients.length > 0 && (
            <div style={{ marginTop: '1rem', background: 'var(--hub-light-surface)', border: '1px solid var(--hub-light-border)', borderRadius: '12px', overflow: 'hidden', textAlign: 'left' }}>
              {filteredClients.map(c => (
                <div 
                  key={c.id} 
                  style={{ padding: '1rem', borderBottom: '1px solid var(--hub-light-border)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}
                  onClick={() => {
                    setSelectedClient(c);
                    setClientSearchText('');
                  }}
                  className="search-result-item"
                >
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-light-pure)' }}>{c.name}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-light-muted)' }}>CNPJ: {c.cnpj} • {c.city}</span>
                  </div>
                  <span className="text-success" style={{ fontSize: '0.875rem' }}>Limite: R$ {formatMoney(c.creditLimit)}</span>
                </div>
              ))}
            </div>
          )}
          
          <div className="new-client-prompt">
            <span>Ou se for uma nova venda:</span>
            <button className="btn-hub-text" onClick={() => alert('Integração ERP: cadastro de novos clientes disponível apenas via painel administrativo.')}><UserPlus size={18} /> Cadastrar Novo Cliente</button>
          </div>
        </div>
      )}

      {selectedClient && (
        <div className="step1-revealed animate-slide-up">
          <div className="selected-client-summary">
            <div className="client-info">
              <strong style={{ fontSize: '1.25rem', color: 'var(--text-light-pure)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {selectedClient.name} <CheckCircle2 size={18} color="var(--hub-red)" />
              </strong>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-light-muted)', display: 'flex', gap: '1rem', marginTop: '0.25rem' }}>
                <span><strong>CNPJ:</strong> {selectedClient.cnpj}</span>
                <span><strong>Cidade:</strong> {selectedClient.city}</span>
                <span className="text-success"><strong>Limite de Crédito:</strong> R$ {formatMoney(selectedClient.creditLimit)}</span>
              </span>
            </div>
            <button 
              className="btn-hub-text" 
              title="Trocar Cliente"
              onClick={() => { setSelectedClient(null); setClientSearchText(''); }}
              style={{ color: 'var(--text-light-muted)' }}
            >
              Trocar Cliente
            </button>
          </div>

          <div className="header-setup-grid animate-fade-in" style={{ marginTop: '3rem' }}>
            <div className="setup-card">
              <div className="setup-header">
                <Building2 size={20} className="icon-hub" />
                <h3>Filial de Faturamento</h3>
              </div>
              <select 
                className="hub-select" 
                value={branch} 
                onChange={(e) => setBranch(e.target.value)}
              >
                <option value="01">01 - Matriz (São Paulo)</option>
                <option value="02">02 - Filial Rio de Janeiro</option>
                <option value="03">03 - Centro de Distribuição (MG)</option>
              </select>
            </div>

            <div className="setup-card">
              <div className="setup-header">
                <FileText size={20} className="icon-hub" />
                <h3>Tipo de Documento</h3>
              </div>
              <div className="radio-group-modern">
                <label className={`radio-card ${orderType === 'orcamento' ? 'active' : ''}`}>
                  <input 
                    type="radio" 
                    name="type" 
                    value="orcamento" 
                    checked={orderType === 'orcamento'} 
                    onChange={(e) => setOrderType(e.target.value)} 
                  />
                  <div className="radio-content">
                    <strong>Orçamento</strong>
                    <span>Não movimenta estoque</span>
                  </div>
                </label>
                <label className={`radio-card ${orderType === 'pedido' ? 'active' : ''}`}>
                  <input 
                    type="radio" 
                    name="type" 
                    value="pedido" 
                    checked={orderType === 'pedido'} 
                    onChange={(e) => setOrderType(e.target.value)} 
                  />
                  <div className="radio-content">
                    <strong>Pedido de Venda</strong>
                    <span>Faturamento Real</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="wizard-footer">
            <div></div>
            <button className="btn-hub-primary" onClick={() => setStep(2)}>
              Avançar para Itens <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderStep2 = () => (
    <div className="wizard-step animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <div>
          <h2>2. Itens do {orderType === 'orcamento' ? 'Orçamento' : 'Pedido'}</h2>
          <p className="step-subtitle">Gerencie os produtos da venda em formato de grid.</p>
        </div>
        <div className="items-toolbar">
          <button 
            className="btn-hub-secondary" 
            style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
            onClick={() => setIsHistoryOpen(true)}
            disabled={clientHistory.length === 0}
            title={clientHistory.length === 0 ? "Cliente não possui histórico" : ""}
          >
            <History size={16} /> Importar do Histórico
          </button>
          <button 
            className="btn-hub-primary" 
            style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
            onClick={addDraftRow}
          >
            <SearchCode size={18} /> Inserir Linha
          </button>
        </div>
      </div>

      {/* History Modal Overlay */}
      {isHistoryOpen && (
        <div className="modal-overlay">
          <div className="modal-content history-modal animate-fade-in">
            <div className="modal-header">
              <div className="modal-title">
                <History size={20} className="icon-hub" />
                <div>
                  <h3>Histórico de Compras</h3>
                  <span>Cliente: {selectedClient?.name}</span>
                </div>
              </div>
              <button className="btn-close-modal" onClick={() => setIsHistoryOpen(false)}>
                <X size={24} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="history-filter-bar">
                <span>Mostrando itens comprados recentemente.</span>
              </div>

              <div className="erp-table-container">
                <table className="erp-table history-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}></th>
                      <th style={{ width: '100px' }}>Data</th>
                      <th>Produto</th>
                      <th style={{ width: '80px', textAlign: 'right' }}>Qtd Ant.</th>
                      <th style={{ width: '120px', textAlign: 'right' }}>V. Unit Ant.</th>
                      <th style={{ width: '100px', textAlign: 'right' }}>Desc Ant.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientHistory.map(h => {
                      const isSelected = selectedHistoryItems.includes(h.id);
                      return (
                        <tr key={h.id} className={isSelected ? 'selected-row' : ''}>
                          <td className="text-center">
                            <input 
                              type="checkbox" 
                              checked={isSelected}
                              onChange={(e) => {
                                if(e.target.checked) setSelectedHistoryItems([...selectedHistoryItems, h.id]);
                                else setSelectedHistoryItems(selectedHistoryItems.filter(id => id !== h.id));
                              }}
                            />
                          </td>
                          <td>{h.date}</td>
                          <td className="font-medium">
                            {h.name} <span style={{fontSize: '0.65rem', color: '#6b7280', display: 'block'}}>{h.code}</span>
                          </td>
                          <td className="text-right">{h.oldQty}</td>
                          <td className="text-right">{formatMoney(h.oldPrice)}</td>
                          <td className="text-right text-success font-medium">{h.oldDiscount}%</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-hub-secondary" onClick={() => setIsHistoryOpen(false)}>Cancelar</button>
              <button 
                className="btn-hub-primary" 
                onClick={importFromHistory}
                disabled={selectedHistoryItems.length === 0}
              >
                Importar {selectedHistoryItems.length} Itens Selecionados
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-width Cart Layout */}
      <div className="cart-full-panel">
        
        {/* Table Header */}
        <div className="cart-list-header">
          <div className="col-desc">Produto</div>
          <div className="col-qtd">Qtd</div>
          <div className="col-unit">V. Unitário (R$)</div>
          <div className="col-desc-pct">Desc (%)</div>
          <div className="col-total">V. Total (R$)</div>
          <div className="col-action">Ações</div>
        </div>

        {/* Table Body / Items */}
        <div className="cart-items-full-list">
          {cart.length === 0 && (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light-muted)' }}>
              Nenhum item no {orderType}. Clique em <strong>Inserir Linha</strong> para começar.
            </div>
          )}

          {cart.map(item => {
            if (!item.isDraft) {
              // =========================
              // RENDER LINHA CONSOLIDADA
              // =========================
              return (
                <div className={`cart-item-row ${item.fromHistory ? 'highlight' : ''}`} key={item.id}>
                  <div className="col-desc">
                    <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                      <strong>{item.name}</strong>
                      {item.fromHistory && <span className="tag-history">Do Histórico</span>}
                    </div>
                    <span>Código: {item.code}</span>
                  </div>
                  <div className="col-qtd">
                    <input 
                      type="number" 
                      value={item.qty} 
                      min="1" 
                      className="hub-input-sm" 
                      onChange={(e) => updateCartItem(item.id, 'qty', e.target.value)}
                    />
                  </div>
                  <div className="col-unit">
                    <input type="text" value={formatMoney(item.price)} disabled className="hub-input-sm disabled" />
                  </div>
                  <div className="col-desc-pct">
                    <input 
                      type="number" 
                      value={item.discount} 
                      min="0" max="100" 
                      className={`hub-input-sm ${item.discount > 0 ? 'input-success' : ''}`} 
                      onChange={(e) => updateCartItem(item.id, 'discount', e.target.value)}
                    />
                  </div>
                  <div className="col-total">
                    <span className="item-row-total">{formatMoney(calculateRowTotal(item))}</span>
                  </div>
                  <div className="col-action" style={{ display: 'flex', justifyContent: 'center' }}>
                    <button className="btn-remove-sm" onClick={() => removeFromCart(item.id)}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            } else {
              // =========================
              // RENDER LINHA DE RASCUNHO
              // =========================
              const draftFilteredProducts = item.searchText.trim() === '' 
                ? [] 
                : mockProducts.filter(p => 
                    p.name.toLowerCase().includes(item.searchText.toLowerCase()) || 
                    p.code.toLowerCase().includes(item.searchText.toLowerCase())
                  );

              return (
                <div className="cart-item-row draft-row animate-fade-in" key={item.id}>
                  <div className="col-desc" style={{ position: 'relative', overflow: 'visible' }}>
                    {!item.selectedProduct ? (
                      <div className="inline-search-wrapper">
                        <Search size={16} className="inline-search-icon" />
                        <input 
                          type="text" 
                          className="hub-input-sm inline-search-input" 
                          placeholder="Buscar produto..." 
                          autoFocus
                          value={item.searchText}
                          onChange={(e) => updateDraftSearch(item.id, e.target.value)}
                        />
                        
                        {draftFilteredProducts.length > 0 && (
                          <div className="inline-dropdown">
                            {draftFilteredProducts.map(p => (
                              <div 
                                key={p.id} 
                                className="inline-dropdown-item"
                                onClick={() => selectDraftProduct(item.id, p)}
                              >
                                <span className="sr-code" style={{ marginRight: '0.5rem' }}>{p.code}</span>
                                <strong>{p.name}</strong>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                        <strong>{item.selectedProduct.name}</strong>
                        <button className="btn-remove-sm" onClick={() => selectDraftProduct(item.id, null)} title="Trocar Produto" style={{ opacity: 1, color: 'var(--text-light-muted)' }}>
                          <X size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <div className="col-qtd">
                    <input 
                      type="number" 
                      value={item.qty} 
                      min="1" 
                      className="hub-input-sm" 
                      disabled={!item.selectedProduct}
                      onChange={(e) => updateCartItem(item.id, 'qty', e.target.value)}
                    />
                  </div>
                  <div className="col-unit">
                    <input 
                      type="text" 
                      value={item.selectedProduct ? formatMoney(item.selectedProduct.price) : '0,00'} 
                      disabled 
                      className="hub-input-sm disabled" 
                    />
                  </div>
                  <div className="col-desc-pct">
                    <input 
                      type="number" 
                      value={item.discount} 
                      min="0" max="100" 
                      className="hub-input-sm" 
                      disabled={!item.selectedProduct}
                      onChange={(e) => updateCartItem(item.id, 'discount', e.target.value)}
                    />
                  </div>
                  <div className="col-total">
                    <span className="item-row-total">
                      {formatMoney(calculateRowTotal(item))}
                    </span>
                  </div>
                  <div className="col-action" style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button 
                      className="btn-hub-primary" 
                      style={{ padding: '0.25rem', borderRadius: '4px' }} 
                      disabled={!item.selectedProduct}
                      onClick={() => confirmDraftRow(item.id)}
                      title="Confirmar Linha"
                    >
                      <CheckCircle2 size={18} />
                    </button>
                    <button 
                      className="btn-remove-sm" 
                      style={{ opacity: 1, padding: '0.25rem' }} 
                      onClick={() => removeFromCart(item.id)}
                      title="Excluir Linha"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            }
          })}
        </div>

        <div className="cart-footer">
          <div className="global-discount">
            <label><Percent size={16} /> Desconto Global Adicional</label>
            <div className="inputs">
              <input type="number" placeholder="%" />
              <input type="number" placeholder="R$" disabled style={{background: 'var(--hub-light-bg)'}} />
            </div>
          </div>
          
          <div className="totals-block">
            <div className="t-row">
              <span>Subtotal Itens:</span>
              <span>R$ {formatMoney(subtotalItens)}</span>
            </div>
            <div className="t-row text-success">
              <span>Descontos Aplicados:</span>
              <span>- R$ {formatMoney(totalDescontosItens)}</span>
            </div>
            <div className="t-row grand">
              <span>Total Final:</span>
              <span>R$ {formatMoney(totalFinal)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="wizard-footer">
        <button className="btn-hub-secondary" onClick={() => setStep(1)}>
          <ArrowLeft size={18} /> Voltar ao Cabeçalho
        </button>
        <button 
          className="btn-hub-primary" 
          onClick={() => setStep(3)}
          disabled={confirmedItems.length === 0}
        >
          Avançar para Pagamento <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="wizard-step animate-fade-in">
      <h2>3. Pagamento e Finalização</h2>
      <p className="step-subtitle">Confirme a condição de faturamento para emitir o documento.</p>
      
      <div className="summary-layout-modern">
        <div className="summary-info-panel">
          <div className="s-card">
            <h3>Resumo da Operação</h3>
            <ul>
              <li><strong>Tipo:</strong> {orderType === 'orcamento' ? 'Orçamento (Sem mov. estoque)' : 'Pedido de Venda (Faturamento)'}</li>
              <li><strong>Filial:</strong> {branch === '01' ? '01 - Matriz (São Paulo)' : branch === '02' ? '02 - Filial Rio de Janeiro' : '03 - Centro de Distribuição (MG)'}</li>
              <li><strong>Cliente:</strong> {selectedClient?.name}</li>
              <li><strong>CNPJ:</strong> {selectedClient?.cnpj}</li>
              <li style={{ borderTop: '1px solid var(--hub-light-border)', paddingTop: '1rem', marginTop: '1rem' }}>
                <strong style={{fontSize: '1.125rem'}}>Total a Pagar:</strong>
                <strong style={{fontSize: '1.25rem', color: 'var(--text-light-pure)'}}>R$ {formatMoney(totalFinal)}</strong>
              </li>
            </ul>
          </div>
        </div>

        <div className="summary-action-panel">
          <div className="payment-select-box">
            <h3>Condição de Pagamento</h3>
            
            <div className="payment-grid-layout">
              <div className="pg-col">
                <label>Condição / Prazo</label>
                <select 
                  className="hub-select" 
                  value={paymentCondition}
                  onChange={(e) => setPaymentCondition(e.target.value)}
                >
                  <option value="001">001 - Boleto Bancário (30/60/90)</option>
                  <option value="002">002 - Pix à Vista (5% Desc)</option>
                  <option value="003">003 - Cartão de Crédito</option>
                </select>
              </div>
              {paymentCondition === '001' && (
                <div className="pg-col animate-fade-in">
                  <label>Adiantamento (Sinal)</label>
                  <input 
                    type="text" 
                    className="hub-input-sm" 
                    placeholder="Ex: 5000,00" 
                    style={{ width: '100%', maxWidth: 'none', textAlign: 'left' }}
                    value={advancePaymentRaw}
                    onChange={(e) => setAdvancePaymentRaw(e.target.value)}
                  />
                </div>
              )}
            </div>

            {paymentCondition === '001' && (
              <div className="installments-section animate-fade-in">
                <div className="installments-header">
                  <h4>Desdobramento de Parcelas</h4>
                  <span className="saldo">Saldo a parcelar: <strong>R$ {formatMoney(saldoParcelar)}</strong></span>
                </div>
                <table className="erp-table installments-table">
                  <thead>
                    <tr>
                      <th style={{width: '60px'}}>Parc.</th>
                      <th>Vencimento</th>
                      <th>Meio de Pgto</th>
                      <th style={{textAlign: 'right'}}>Valor (R$)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {advanceVal > 0 && (
                      <tr className="advance-row">
                        <td><strong>Sinal</strong></td>
                        <td><input type="date" className="hub-input-sm" style={{width: '100%', maxWidth: 'none', textAlign: 'left'}} /></td>
                        <td>PIX (Adiant.)</td>
                        <td className="editable-cell"><input type="text" value={formatMoney(advanceVal)} readOnly /></td>
                      </tr>
                    )}
                    <tr>
                      <td><strong>01/03</strong></td>
                      <td><input type="date" className="hub-input-sm" style={{width: '100%', maxWidth: 'none', textAlign: 'left'}} /></td>
                      <td>Boleto</td>
                      <td className="editable-cell"><input type="text" defaultValue={formatMoney(parcelaValue)} /></td>
                    </tr>
                    <tr>
                      <td><strong>02/03</strong></td>
                      <td><input type="date" className="hub-input-sm" style={{width: '100%', maxWidth: 'none', textAlign: 'left'}} /></td>
                      <td>Boleto</td>
                      <td className="editable-cell"><input type="text" defaultValue={formatMoney(parcelaValue)} /></td>
                    </tr>
                    <tr>
                      <td><strong>03/03</strong></td>
                      <td><input type="date" className="hub-input-sm" style={{width: '100%', maxWidth: 'none', textAlign: 'left'}} /></td>
                      <td>Boleto</td>
                      <td className="editable-cell"><input type="text" defaultValue={formatMoney(parcelaValue)} /></td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="3" style={{textAlign: 'right'}}><strong>Soma das Parcelas:</strong></td>
                      <td style={{textAlign: 'right'}}><strong>R$ {formatMoney(advanceVal + (parcelaValue * 3))}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>

          <div className="notes-box">
            {!isNotesOpen ? (
              <button 
                className="btn-hub-text" 
                onClick={() => setIsNotesOpen(true)}
                style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center', color: 'var(--text-light-muted)' }}
              >
                <Plus size={16} /> Adicionar Observações do {orderType === 'orcamento' ? 'Orçamento' : 'Pedido'}
              </button>
            ) : (
              <div className="animate-fade-in" style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '0.875rem', color: 'var(--text-light-pure)' }}>Observações</h3>
                  <button className="btn-remove-sm" onClick={() => setIsNotesOpen(false)} style={{opacity: 1}}><X size={16} /></button>
                </div>
                <textarea placeholder="Ex: Entregar apenas em horário comercial..." rows="3"></textarea>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="wizard-footer">
        <button className="btn-hub-secondary" onClick={() => setStep(2)}>
          <ArrowLeft size={18} /> Voltar aos Itens
        </button>
        <button className="btn-hub-primary" style={{ padding: '1rem 3rem', fontSize: '1.125rem' }} onClick={handleEmitOrder}>
          <CheckCircle2 size={24} /> {orderType === 'orcamento' ? 'Salvar Orçamento' : 'Emitir Pedido de Venda'}
        </button>
      </div>
    </div>
  );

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
              <span>Cabeçalho</span>
            </div>
            <div className={`progress-line ${step >= 2 ? 'active' : ''}`}></div>
            <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
              <div className="step-circle">2</div>
              <span>Itens</span>
            </div>
            <div className={`progress-line ${step >= 3 ? 'active' : ''}`}></div>
            <div className={`progress-step ${step >= 3 ? 'active' : ''}`}>
              <div className="step-circle">3</div>
              <span>Finalização</span>
            </div>
          </div>

          <div className="hub-section wizard-body">
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
          </div>
        </div>
      </main>
    </div>
  );
}
