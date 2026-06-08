import { create } from 'zustand';

export const useOrderStore = create((set) => ({
  step: 1,
  selectedClient: null,
  orderType: 'pedido',
  branch: '01',
  cart: [],
  paymentCondition: '001',
  advancePaymentRaw: '',
  
  setStep: (step) => set({ step }),
  setSelectedClient: (client) => set({ selectedClient: client }),
  setOrderType: (type) => set({ orderType: type }),
  setBranch: (branch) => set({ branch }),
  
  addDraftRow: () => set((state) => ({
    cart: [...state.cart, { 
      id: 'draft_' + Date.now(), 
      isDraft: true, 
      searchText: '', 
      selectedProduct: null, 
      qty: 1, 
      discount: 0 
    }]
  })),
  
  updateCartItem: (id, field, value) => set((state) => ({
    cart: state.cart.map(item => {
      if (item.id === id) {
        let finalVal = field === 'searchText' ? value : parseFloat(value) || 0;
        if (field === 'qty' && finalVal < 1) finalVal = 1;
        if (field === 'discount' && finalVal < 0) finalVal = 0;
        if (field === 'discount' && finalVal > 100) finalVal = 100;
        return { ...item, [field]: finalVal };
      }
      return item;
    })
  })),

  selectDraftProduct: (draftId, product) => set((state) => ({
    cart: state.cart.map(item => item.id === draftId ? { 
      ...item, 
      selectedProduct: product,
      searchText: '' 
    } : item)
  })),

  confirmDraftRow: (draftId) => set((state) => ({
    cart: state.cart.map(item => {
      if (item.id === draftId && item.selectedProduct) {
        return {
          id: item.selectedProduct.id + '_' + Date.now(),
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
    })
  })),

  removeFromCart: (id) => set((state) => ({
    cart: state.cart.filter(i => i.id !== id)
  })),

  setPaymentCondition: (condition) => set({ paymentCondition: condition }),
  setAdvancePaymentRaw: (value) => set({ advancePaymentRaw: value }),
  
  resetOrder: () => set({
    step: 1,
    selectedClient: null,
    orderType: 'pedido',
    branch: '01',
    cart: [],
    paymentCondition: '001',
    advancePaymentRaw: ''
  })
}));
