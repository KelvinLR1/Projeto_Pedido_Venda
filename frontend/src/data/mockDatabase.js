export const mockClients = [
  { id: 1, name: 'Tech Solutions LTDA', cnpj: '12.345.678/0001-90', city: 'São Paulo/SP', creditLimit: 50000.00 },
  { id: 2, name: 'Mercado Central S/A', cnpj: '98.765.432/0001-10', city: 'Campinas/SP', creditLimit: 15000.00 },
  { id: 3, name: 'Construtora Alfa', cnpj: '45.123.987/0001-55', city: 'Belo Horizonte/MG', creditLimit: 120000.00 },
  { id: 4, name: 'Padaria do João', cnpj: '11.222.333/0001-44', city: 'Rio de Janeiro/RJ', creditLimit: 5000.00 },
  { id: 5, name: 'Clínica Bem Estar', cnpj: '99.888.777/0001-66', city: 'Curitiba/PR', creditLimit: 25000.00 }
];

export const mockProducts = [
  { id: '101', code: 'DELL-R440', name: 'Servidor Rack Dell PowerEdge R440', price: 14500.00, stock: 12 },
  { id: '102', code: 'DELL-M27', name: 'Monitor Dell 27" 4K USB-C', price: 2450.00, stock: 45 },
  { id: '103', code: 'MS-WS22', name: 'Licença Windows Server 2022', price: 3200.00, stock: 999 },
  { id: '104', code: 'LOGI-MX', name: 'Teclado Mecânico Logitech MX', price: 850.00, stock: 30 },
  { id: '105', code: 'APC-1500', name: 'Nobreak APC 1500VA Bivolt', price: 1200.00, stock: 8 },
  { id: '106', code: 'CISCO-SW', name: 'Switch Cisco Catalyst 24 Portas', price: 4100.00, stock: 5 },
  { id: '107', code: 'UBIQ-AP', name: 'Access Point Ubiquiti UniFi U6', price: 1150.00, stock: 22 },
  { id: '108', code: 'HP-MFP', name: 'Impressora Multifuncional HP LaserJet', price: 1800.00, stock: 15 },
  { id: '109', code: 'KAS-EP', name: 'Licença Kaspersky Endpoint 1 Ano', price: 120.00, stock: 999 },
  { id: '110', code: 'CAB-CAT6', name: 'Caixa Cabo de Rede CAT6 305m', price: 650.00, stock: 40 }
];

// Compras antigas para o Modal de Histórico (Mapeado por Client ID)
export const mockHistory = {
  // Tech Solutions
  1: [
    { id: 'h1', productId: '102', date: '15/05/2026', code: 'DELL-M27', name: 'Monitor Dell 27" 4K USB-C', oldQty: 2, oldPrice: 2450.00, oldDiscount: 5 },
    { id: 'h2', productId: '104', date: '10/04/2026', code: 'LOGI-MX', name: 'Teclado Mecânico Logitech MX', oldQty: 5, oldPrice: 850.00, oldDiscount: 0 },
    { id: 'h3', productId: '105', date: '02/02/2026', code: 'APC-1500', name: 'Nobreak APC 1500VA Bivolt', oldQty: 1, oldPrice: 1200.00, oldDiscount: 0 }
  ],
  // Mercado Central
  2: [
    { id: 'h4', productId: '108', date: '20/03/2026', code: 'HP-MFP', name: 'Impressora Multifuncional HP LaserJet', oldQty: 1, oldPrice: 1800.00, oldDiscount: 10 },
    { id: 'h5', productId: '110', date: '15/01/2026', code: 'CAB-CAT6', name: 'Caixa Cabo de Rede CAT6 305m', oldQty: 3, oldPrice: 650.00, oldDiscount: 0 }
  ]
};
