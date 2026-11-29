export const INITIAL_CUSTOMERS = [
  {
    id: 'cust-ramesh',
    name: 'Ramesh Sharma',
    phone: '+91 98201 45120',
    balance: 900,
    lastUpdated: 'Today, 10:15 AM',
    transactions: [
      {
        id: 'tx-101',
        type: 'CREDIT',
        amount: 550,
        items: ['5 kg Aashirvaad Atta', '1 kg Toor Dal'],
        note: 'Monthly ration udhaar',
        timestamp: '2 days ago, 6:40 PM',
      },
      {
        id: 'tx-102',
        type: 'CREDIT',
        amount: 350,
        items: ['2 kg Chini', '1 Ltr Mustard Oil'],
        note: 'Evening khata entry',
        timestamp: 'Today, 10:15 AM',
      },
    ],
  },
  {
    id: 'cust-suresh',
    name: 'Suresh Sharma',
    phone: '+91 98192 77341',
    balance: 480,
    lastUpdated: 'Yesterday, 8:20 PM',
    transactions: [
      {
        id: 'tx-201',
        type: 'CREDIT',
        amount: 480,
        items: ['1 kg Chai Patti', '2 Parle-G Family Pack', '2 Ltr Doodh'],
        note: 'Morning & evening bill',
        timestamp: 'Yesterday, 8:20 PM',
      },
    ],
  },
  {
    id: 'cust-anita',
    name: 'Anita Verma',
    phone: '+91 97690 33108',
    balance: 620,
    lastUpdated: 'Yesterday, 1:10 PM',
    transactions: [
      {
        id: 'tx-301',
        type: 'CREDIT',
        amount: 820,
        items: ['5 kg Basmati Chawal', '4 Lux Sabun', '1 Tata Namak'],
        note: 'Weekly groceries',
        timestamp: '3 days ago, 11:05 AM',
      },
      {
        id: 'tx-302',
        type: 'PAYMENT',
        amount: 200,
        items: ['Cash jama'],
        note: 'Partial settlement',
        timestamp: 'Yesterday, 1:10 PM',
      },
    ],
  },
];

export const INITIAL_STOCK_ITEMS = [
  {
    id: 'stock-oil',
    name: 'Fortune Soyabean Oil',
    category: 'Cooking Oil',
    urgency: 'Low Stock',
    addedAt: 'Today, 9:05 AM',
    source: 'Manual',
  },
  {
    id: 'stock-dal',
    name: 'Toor Dal',
    category: 'Pulses & Grains',
    urgency: 'Low Stock',
    addedAt: 'Yesterday, 7:30 PM',
    source: 'Manual',
  },
];

export const SIMULATOR_CHIPS = [
  {
    id: 'sim-add-credit',
    label: 'Ramesh ₹350 Udhaar',
    utterance: 'Ramesh Sharma ke naam pe 350 rupaye likh do, do kilo chini aur ek tel ka packet',
    confidence: 0.94,
    badge: 'ADD_CREDIT',
  },
  {
    id: 'sim-query',
    label: 'Ramesh Total?',
    utterance: 'Ramesh ka total kitna hua?',
    confidence: 0.96,
    badge: 'QUERY_BALANCE',
  },
  {
    id: 'sim-whatsapp',
    label: 'WhatsApp Bhejo',
    utterance: 'Haan, WhatsApp par bhej do',
    confidence: 0.95,
    badge: 'SEND_WHATSAPP',
  },
  {
    id: 'sim-stock',
    label: 'Tata Namak Khatam',
    utterance: 'Tata Namak khatam hone wala hai, list mein daal do',
    confidence: 0.92,
    badge: 'ADD_STOCK',
  },
  {
    id: 'sim-ambiguous',
    label: 'Sharma ji ₹200',
    utterance: 'Sharma ji ke 200 rupaye likh do',
    confidence: 0.91,
    badge: 'DISAMBIGUATE',
  },
  {
    id: 'sim-noise',
    label: 'Shor / Low Conf (0.42)',
    utterance: 'hmmm... shor...',
    confidence: 0.42,
    badge: 'NOISE_GATE',
  },
  {
    id: 'sim-undo',
    label: 'Pichli Entry Hatao',
    utterance: 'Pichli entry hata do',
    confidence: 0.93,
    badge: 'UNDO_LAST',
  },
];
