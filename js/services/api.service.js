export const BankingApiService = {
  latency: 180,
  state: {
    userName: 'Valentina Reyes',
    userId: 'EQ-2048-7361',
    accountNumber: '•••• 2048',
    selectedCardIndex: 0,
    cardFrozen: false,
    balance: 4850900,
    hideBalance: false,
    hideCard: false,
    alerts: {
      notifyTransactions: true,
      minBalanceThreshold: 500000
    },
    ownAccounts: [
      { id: 'own-1', name: 'Cuenta Vista (Propia)', bank: 'Banco Equilibrio', account: '•••• 7391', isOwn: true },
      { id: 'own-2', name: 'Cuenta Ahorro (Propia)', bank: 'Banco Equilibrio', account: '•••• 2048', isOwn: true }
    ],
    contacts: [
      { id: 'c-1', name: 'Andrés Soto', initials: 'AS', bank: 'BancoEstado', account: '•••• 1138', isOwn: false },
      { id: 'c-2', name: 'Sofía Muñoz', initials: 'SM', bank: 'Banco Santander', account: '•••• 7062', isOwn: false },
      { id: 'c-3', name: 'Mateo Torres', initials: 'MT', bank: 'Banco BCI', account: '•••• 4590', isOwn: false },
      { id: 'c-4', name: 'Café Central', initials: 'CC', bank: 'Banco Equilibrio', account: '•••• 8374', isOwn: false }
    ],
    movements: [
      { id: 'm-01', date: '2026-11-24', month: '2026-11', desc: 'Abono Remuneración Noviembre', category: 'Sueldo', amount: 2650000, type: 'in' },
      { id: 'm-02', date: '2026-11-20', month: '2026-11', desc: 'Transferencia a Andrés Soto', category: 'Transferencia', amount: 120000, type: 'out' },
      { id: 'm-03', date: '2026-11-12', month: '2026-11', desc: 'Supermercado Jumbo Las Condes', category: 'Alimentación', amount: 89450, type: 'out' },
      { id: 'm-04', date: '2026-10-25', month: '2026-10', desc: 'Abono Remuneración Octubre', category: 'Sueldo', amount: 2650000, type: 'in' },
      { id: 'm-05', date: '2026-10-15', month: '2026-10', desc: 'Pago Arriendo Inmobiliaria Parque', category: 'Vivienda', amount: 780000, type: 'out' },
      { id: 'm-06', date: '2026-10-04', month: '2026-10', desc: 'LATAM Airlines - Pasaje Nacional', category: 'Viajes', amount: 145900, type: 'out' },
      { id: 'm-07', date: '2026-09-25', month: '2026-09', desc: 'Abono Remuneración Septiembre', category: 'Sueldo', amount: 2650000, type: 'in' },
      { id: 'm-08', date: '2026-09-14', month: '2026-09', desc: 'Restaurante BordeRío', category: 'Gastronomía', amount: 68500, type: 'out' },
      { id: 'm-09', date: '2026-08-25', month: '2026-08', desc: 'Abono Remuneración Agosto', category: 'Sueldo', amount: 2580000, type: 'in' },
      { id: 'm-10', date: '2026-08-10', month: '2026-08', desc: 'Clínica Alemana - Consulta', category: 'Salud', amount: 54000, type: 'out' },
      { id: 'm-11', date: '2026-06-25', month: '2026-06', desc: 'Devolución Impuestos Tesorería', category: 'Abono', amount: 410000, type: 'in' },
      { id: 'm-12', date: '2026-06-08', month: '2026-06', desc: 'Apple Store Online', category: 'Tecnología', amount: 320000, type: 'out' },
      { id: 'm-13', date: '2026-03-22', month: '2026-03', desc: 'Pago Permiso de Circulación', category: 'Automóvil', amount: 195000, type: 'out' },
      { id: 'm-14', date: '2026-03-05', month: '2026-03', desc: 'Transferencia recibida de Sofía Muñoz', category: 'Transferencia', amount: 95000, type: 'in' },
      { id: 'm-15', date: '2025-12-23', month: '2025-12', desc: 'Bono Anual Fin de Año', category: 'Sueldo', amount: 1200000, type: 'in' },
      { id: 'm-16', date: '2025-12-18', month: '2025-12', desc: 'Compras Navideñas Parque Arauco', category: 'Comercio', amount: 240000, type: 'out' }
    ]
  },

  async _runLocalOperation(endpoint) {
    await new Promise(resolve => setTimeout(resolve, this.latency));
    console.debug(`[VISTA PREVIA ${endpoint}] Operación local`);
  },

  filterMovements({ text, month, type, min, max }) {
    return this.state.movements.filter(m => {
      if (month && month !== 'ALL' && m.month !== month) return false;
      if (type && type !== 'all' && m.type !== type) return false;
      if (min && m.amount < Number(min)) return false;
      if (max && m.amount > Number(max)) return false;
      if (text) {
        const q = text.toLowerCase();
        if (!m.desc.toLowerCase().includes(q) && !m.category.toLowerCase().includes(q) && !m.date.includes(q)) return false;
      }
      return true;
    });
  },

  async createTransfer({ recipient, amount, memo }) {
    await this._runLocalOperation('POST /api/v1/transfers');
    if (amount > this.state.balance) throw new Error('Saldo insuficiente en Cuenta Corriente');
    this.state.balance -= amount;

    const opId = 'EQ-' + Math.floor(100000 + Math.random() * 900000);
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];

    this.state.movements.unshift({
      id: 'm-' + Date.now(),
      date: dateStr,
      month: dateStr.slice(0, 7),
      desc: `Transferencia a ${recipient.name}${memo ? ' (' + memo + ')' : ''}`,
      category: recipient.isOwn ? 'Cuentas Propias' : 'Transferencia',
      amount,
      type: 'out'
    });

    return {
      opId,
      date: `${dateStr} ${now.toTimeString().slice(0, 5)}`,
      origin: `Cuenta Corriente ${this.state.accountNumber}`,
      recipient,
      amount,
      memo: memo || 'Sin glosa'
    };
  },

  async addContact(contact) {
    await this._runLocalOperation('POST /api/v1/contacts');
    const initials = contact.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    const item = { id: 'c-' + Date.now(), initials, isOwn: false, ...contact };
    this.state.contacts.unshift(item);
    return item;
  },

  async deleteContact(id) {
    await this._runLocalOperation(`DELETE /api/v1/contacts/${id}`);
    this.state.contacts = this.state.contacts.filter(c => c.id !== id);
  }
};

export const virtualCardsData = [
  {
    name: 'Black Signature',
    bgClass: 'bg-gradient-to-br from-[#26292f] via-[#15171b] to-[#090a0c] text-white border-white/15',
    embossClass: 'emboss-dark font-serif font-bold text-[130px] leading-none',
    tierColor: 'text-champagne',
    number: '•••• •••• •••• 4821',
    exp: '••/••',
    cvv: '•••'
  },
  {
    name: 'Platinum Matte',
    bgClass: 'bg-gradient-to-br from-[#b5b1ac] via-[#88847f] to-[#5e5b57] text-white border-white/30',
    embossClass: 'emboss-platinum font-serif font-bold text-[130px] leading-none',
    tierColor: 'text-white/90',
    number: '•••• •••• •••• 0937',
    exp: '••/••',
    cvv: '•••'
  },
  {
    name: 'Pearl Minimal',
    bgClass: 'bg-gradient-to-br from-[#ffffff] via-[#f4f5f7] to-[#e4e7ec] text-carbon border-gray-300',
    embossClass: 'emboss-pearl font-serif font-bold text-[130px] leading-none',
    tierColor: 'text-champagne font-bold',
    number: '•••• •••• •••• 6614',
    exp: '••/••',
    cvv: '•••'
  }
];
