import { BusinessType, CreditEntry, Customer, Expense, Product, Sale, Shop } from '../types';

export interface MalawiPreset {
  businessType: BusinessType;
  shopName: string;
  city: string;
  phone: string;
  tpin: string;
  airtelMerchantCode: string;
  mpambaMerchantCode: string;
  products: Omit<Product, 'id' | 'ownerId'>[];
  customers: Omit<Customer, 'id' | 'ownerId'>[];
}

export const MALAWI_PRESETS: Record<BusinessType, MalawiPreset> = {
  retail: {
    businessType: 'retail',
    shopName: 'Kamuzu Rd Traders',
    city: 'Area 2, Lilongwe',
    phone: '+265 999 412 880',
    tpin: '31048291',
    airtelMerchantCode: '112408',
    mpambaMerchantCode: '782019',
    products: [
      { sku: 'GR-101', name: 'Pembe Maize Flour 10kg', category: 'Staples', unit: '10kg bag', costPriceMwk: 12000, sellPriceMwk: 14500, stockQty: 34, reorderLevel: 10 },
      { sku: 'GR-102', name: 'Kukoma Cooking Oil 2L', category: 'Pantry', unit: '2L bottle', costPriceMwk: 8200, sellPriceMwk: 9800, stockQty: 26, reorderLevel: 8 },
      { sku: 'GR-103', name: 'Illovo Brown Sugar 1kg', category: 'Staples', unit: '1kg pack', costPriceMwk: 1950, sellPriceMwk: 2400, stockQty: 48, reorderLevel: 15 },
      { sku: 'GR-104', name: 'Rab Processors Tea 250g', category: 'Beverages', unit: '250g box', costPriceMwk: 2600, sellPriceMwk: 3200, stockQty: 19, reorderLevel: 6 },
      { sku: 'GR-105', name: 'Chibuku Super 1L', category: 'Beverages', unit: '1L bottle', costPriceMwk: 1300, sellPriceMwk: 1650, stockQty: 5, reorderLevel: 12 },
      { sku: 'GR-106', name: 'Sunfoil Washing Soap Bar', category: 'Household', unit: 'bar', costPriceMwk: 1500, sellPriceMwk: 1900, stockQty: 30, reorderLevel: 10 },
      { sku: 'GR-107', name: 'Colgate Herbal 100ml', category: 'Personal Care', unit: 'tube', costPriceMwk: 2200, sellPriceMwk: 2800, stockQty: 14, reorderLevel: 6 },
      { sku: 'GR-108', name: 'Royco Mchuzi Mix', category: 'Pantry', unit: 'sachet', costPriceMwk: 320, sellPriceMwk: 450, stockQty: 64, reorderLevel: 20 },
      { sku: 'AT-201', name: 'Airtel Airtime 1,000', category: 'Airtime', unit: 'voucher', costPriceMwk: 940, sellPriceMwk: 1000, stockQty: 45, reorderLevel: 15 },
      { sku: 'AT-202', name: 'TNM Airtime 1,000', category: 'Airtime', unit: 'voucher', costPriceMwk: 940, sellPriceMwk: 1000, stockQty: 38, reorderLevel: 15 },
      { sku: 'GR-109', name: 'Kilombero Rice 5kg', category: 'Staples', unit: '5kg bag', costPriceMwk: 10500, sellPriceMwk: 12800, stockQty: 7, reorderLevel: 10 },
      { sku: 'GR-110', name: 'Sobo Squash Orange 2L', category: 'Beverages', unit: '2L bottle', costPriceMwk: 4100, sellPriceMwk: 5000, stockQty: 22, reorderLevel: 8 },
    ],
    customers: [
      { fullName: 'Chimwemwe Banda', phone: '+265 999 301 442', location: 'Area 47, Lilongwe', creditLimitMwk: 85000, balanceOwedMwk: 28500, dueDate: '2026-12-22', status: 'owing' },
      { fullName: 'Thandiwe Phiri', phone: '+265 888 712 190', location: 'Kawale 1, Lilongwe', creditLimitMwk: 60000, balanceOwedMwk: 44000, dueDate: '2026-12-10', status: 'overdue' },
      { fullName: 'Kondwani Mwale', phone: '+265 995 118 650', location: 'Area 18, Lilongwe', creditLimitMwk: 100000, balanceOwedMwk: 0, dueDate: '', status: 'clear' },
      { fullName: 'Zione Gondwe', phone: '+265 884 509 211', location: 'Biwi Market, Lilongwe', creditLimitMwk: 50000, balanceOwedMwk: 16200, dueDate: '2026-12-24', status: 'owing' },
    ],
  },
  hardware: {
    businessType: 'hardware',
    shopName: 'Limbe Builders Depot',
    city: 'Limbe, Blantyre',
    phone: '+265 888 540 219',
    tpin: '31094812',
    airtelMerchantCode: '220914',
    mpambaMerchantCode: '651042',
    products: [
      { sku: 'HW-101', name: 'Lafarge Supaset Cement 50kg', category: 'Cement', unit: '50kg bag', costPriceMwk: 21500, sellPriceMwk: 24500, stockQty: 42, reorderLevel: 15 },
      { sku: 'HW-102', name: 'IBR Iron Sheet 3m 28G', category: 'Roofing', unit: 'sheet', costPriceMwk: 18000, sellPriceMwk: 21000, stockQty: 18, reorderLevel: 10 },
      { sku: 'HW-103', name: 'Wire Nails 4-Inch 1kg', category: 'Fasteners', unit: '1kg pack', costPriceMwk: 3300, sellPriceMwk: 4200, stockQty: 6, reorderLevel: 10 },
      { sku: 'HW-104', name: 'PVC Conduit Pipe 20mm', category: 'Electrical', unit: '3m pipe', costPriceMwk: 2900, sellPriceMwk: 3800, stockQty: 35, reorderLevel: 12 },
      { sku: 'HW-105', name: 'Weatherguard Paint 5L White', category: 'Paint', unit: '5L tin', costPriceMwk: 41000, sellPriceMwk: 48000, stockQty: 9, reorderLevel: 5 },
      { sku: 'HW-106', name: 'Heavy Duty Padlock 50mm', category: 'Security', unit: 'piece', costPriceMwk: 4800, sellPriceMwk: 6500, stockQty: 24, reorderLevel: 8 },
    ],
    customers: [
      { fullName: 'Madalitso Nkhoma', phone: '+265 999 814 022', location: 'Chilomoni, Blantyre', creditLimitMwk: 350000, balanceOwedMwk: 147000, dueDate: '2026-12-23', status: 'owing' },
      { fullName: 'Patrick Chibwana', phone: '+265 888 223 710', location: 'Bangwe, Blantyre', creditLimitMwk: 200000, balanceOwedMwk: 84000, dueDate: '2026-12-08', status: 'overdue' },
      { fullName: 'Grace Mbewe', phone: '+265 991 660 398', location: 'Ndirande, Blantyre', creditLimitMwk: 150000, balanceOwedMwk: 0, dueDate: '', status: 'clear' },
    ],
  },
  agro: {
    businessType: 'agro',
    shopName: 'Kasungu Agro Inputs',
    city: 'Boma Centre, Kasungu',
    phone: '+265 999 208 551',
    tpin: '31077410',
    airtelMerchantCode: '330812',
    mpambaMerchantCode: '842091',
    products: [
      { sku: 'AG-101', name: 'NPK 23:21:0+4S 50kg', category: 'Fertilizer', unit: '50kg bag', costPriceMwk: 74000, sellPriceMwk: 82000, stockQty: 28, reorderLevel: 10 },
      { sku: 'AG-102', name: 'UREA Fertilizer 50kg', category: 'Fertilizer', unit: '50kg bag', costPriceMwk: 72000, sellPriceMwk: 79500, stockQty: 22, reorderLevel: 10 },
      { sku: 'AG-103', name: 'SC 403 Maize Seed 5kg', category: 'Seeds', unit: '5kg pack', costPriceMwk: 22500, sellPriceMwk: 26500, stockQty: 7, reorderLevel: 10 },
      { sku: 'AG-104', name: 'Glyphosate Herbicide 1L', category: 'Crop Care', unit: '1L bottle', costPriceMwk: 12800, sellPriceMwk: 15800, stockQty: 19, reorderLevel: 6 },
      { sku: 'AG-105', name: 'Knapsack Sprayer 16L', category: 'Equipment', unit: 'unit', costPriceMwk: 45000, sellPriceMwk: 54000, stockQty: 6, reorderLevel: 3 },
      { sku: 'AG-106', name: 'Groundnut Seed CG7 2kg', category: 'Seeds', unit: '2kg pack', costPriceMwk: 7800, sellPriceMwk: 9500, stockQty: 31, reorderLevel: 10 },
    ],
    customers: [
      { fullName: 'Mphatso Kachale', phone: '+265 999 441 903', location: 'Chisinga EPA, Kasungu', creditLimitMwk: 400000, balanceOwedMwk: 164000, dueDate: '2026-12-28', status: 'owing' },
      { fullName: 'Loveness Tembo', phone: '+265 888 905 314', location: 'Santhe, Kasungu', creditLimitMwk: 250000, balanceOwedMwk: 79500, dueDate: '2026-12-09', status: 'overdue' },
    ],
  },
  pharmacy: {
    businessType: 'pharmacy',
    shopName: 'Mzuzu Care Pharmacy',
    city: 'Orton Chirwa Ave, Mzuzu',
    phone: '+265 888 310 772',
    tpin: '31065904',
    airtelMerchantCode: '449012',
    mpambaMerchantCode: '910428',
    products: [
      { sku: 'PH-101', name: 'Paracetamol 500mg (10s)', category: 'Pain Relief', unit: 'strip', costPriceMwk: 350, sellPriceMwk: 600, stockQty: 85, reorderLevel: 25 },
      { sku: 'PH-102', name: 'Coartem 24s Adult Pack', category: 'Antimalarial', unit: 'pack', costPriceMwk: 3400, sellPriceMwk: 4500, stockQty: 18, reorderLevel: 10 },
      { sku: 'PH-103', name: 'Amoxicillin 500mg (21s)', category: 'Antibiotics', unit: 'course', costPriceMwk: 2600, sellPriceMwk: 3800, stockQty: 12, reorderLevel: 10 },
      { sku: 'PH-104', name: 'ORS Rehydration Sachet', category: 'Hydration', unit: 'sachet', costPriceMwk: 750, sellPriceMwk: 1200, stockQty: 40, reorderLevel: 15 },
      { sku: 'PH-105', name: 'Digital Thermometer', category: 'Devices', unit: 'unit', costPriceMwk: 4800, sellPriceMwk: 6500, stockQty: 5, reorderLevel: 6 },
      { sku: 'PH-106', name: 'Cough Linctus Syrup 100ml', category: 'Respiratory', unit: 'bottle', costPriceMwk: 2200, sellPriceMwk: 3200, stockQty: 21, reorderLevel: 8 },
    ],
    customers: [
      { fullName: 'Dr. Dalitso Luhanga', phone: '+265 999 772 104', location: 'Katoto, Mzuzu', creditLimitMwk: 120000, balanceOwedMwk: 24500, dueDate: '2026-12-26', status: 'owing' },
      { fullName: 'Tadala Nyirenda', phone: '+265 881 402 899', location: 'Chibavi, Mzuzu', creditLimitMwk: 40000, balanceOwedMwk: 0, dueDate: '', status: 'clear' },
    ],
  },
  wholesale: {
    businessType: 'wholesale',
    shopName: 'Blantyre Bulk Mart',
    city: 'Ginnery Corner, Blantyre',
    phone: '+265 999 605 110',
    tpin: '31088120',
    airtelMerchantCode: '551920',
    mpambaMerchantCode: '803114',
    products: [
      { sku: 'WH-101', name: 'Kukoma Oil 2L (Carton of 6)', category: 'Cartons', unit: 'carton', costPriceMwk: 47000, sellPriceMwk: 53400, stockQty: 24, reorderLevel: 8 },
      { sku: 'WH-102', name: 'Illovo Sugar 1kg (Bale of 20)', category: 'Bales', unit: 'bale', costPriceMwk: 38000, sellPriceMwk: 43000, stockQty: 18, reorderLevel: 6 },
      { sku: 'WH-103', name: 'Pembe Flour 10kg (5 Pack)', category: 'Staples', unit: 'bundle', costPriceMwk: 58500, sellPriceMwk: 66000, stockQty: 14, reorderLevel: 5 },
      { sku: 'WH-104', name: 'Coca-Cola 300ml Crate (24)', category: 'Beverages', unit: 'crate', costPriceMwk: 18000, sellPriceMwk: 21600, stockQty: 11, reorderLevel: 8 },
      { sku: 'WH-105', name: 'Sunfoil Soap (Box of 25)', category: 'Household', unit: 'box', costPriceMwk: 35000, sellPriceMwk: 41000, stockQty: 4, reorderLevel: 6 },
    ],
    customers: [
      { fullName: 'Mwanza Mini-Mart', phone: '+265 999 102 334', location: 'Mwanza Boma', creditLimitMwk: 600000, balanceOwedMwk: 215000, dueDate: '2026-12-21', status: 'owing' },
      { fullName: 'Chikwawa Tuckshop', phone: '+265 888 450 912', location: 'Nchalo, Chikwawa', creditLimitMwk: 300000, balanceOwedMwk: 98000, dueDate: '2026-12-11', status: 'overdue' },
    ],
  },
};

export function createDemoSeedData(ownerId: string, presetKey: BusinessType = 'retail') {
  const preset = MALAWI_PRESETS[presetKey];
  const now = Date.now();
  const shop: Shop = {
    id: 'demo-shop',
    ownerId,
    shopName: preset.shopName,
    businessType: preset.businessType,
    city: preset.city,
    phone: preset.phone,
    tpin: preset.tpin,
    vatEnabled: false,
    airtelMerchantCode: preset.airtelMerchantCode,
    mpambaMerchantCode: preset.mpambaMerchantCode,
  };

  const products: Product[] = preset.products.map((p, idx) => ({
    ...p,
    id: `prod-${idx + 1}`,
    ownerId,
  }));

  const customers: Customer[] = preset.customers.map((c, idx) => ({
    ...c,
    id: `cust-${idx + 1}`,
    ownerId,
  }));

  const p1 = products[0];
  const p2 = products[1];
  const p3 = products[2];
  const c1 = customers[0];

  const sales: Sale[] = [
    {
      id: 'sale-1001',
      ownerId,
      receiptNo: 'KD-1041',
      paymentMethod: 'cash',
      paymentRef: '',
      customerId: '',
      customerName: 'Walk-in Customer',
      subtotalMwk: p1.sellPriceMwk * 2 + p3.sellPriceMwk * 2,
      discountMwk: 0,
      vatMwk: 0,
      totalMwk: p1.sellPriceMwk * 2 + p3.sellPriceMwk * 2,
      profitMwk: (p1.sellPriceMwk - p1.costPriceMwk) * 2 + (p3.sellPriceMwk - p3.costPriceMwk) * 2,
      itemCount: 4,
      itemsSummary: `2x ${p1.name}, 2x ${p3.name}`,
      status: 'completed',
      createdAtMs: now - 1000 * 60 * 145,
    },
    {
      id: 'sale-1002',
      ownerId,
      receiptNo: 'KD-1042',
      paymentMethod: 'airtel_money',
      paymentRef: 'AM-842910',
      customerId: '',
      customerName: 'Walk-in Customer',
      subtotalMwk: p2.sellPriceMwk * 2,
      discountMwk: 0,
      vatMwk: 0,
      totalMwk: p2.sellPriceMwk * 2,
      profitMwk: (p2.sellPriceMwk - p2.costPriceMwk) * 2,
      itemCount: 2,
      itemsSummary: `2x ${p2.name}`,
      status: 'completed',
      createdAtMs: now - 1000 * 60 * 92,
    },
    {
      id: 'sale-1003',
      ownerId,
      receiptNo: 'KD-1043',
      paymentMethod: 'tnm_mpamba',
      paymentRef: 'MP-309412',
      customerId: '',
      customerName: 'Walk-in Customer',
      subtotalMwk: p1.sellPriceMwk + p2.sellPriceMwk,
      discountMwk: 500,
      vatMwk: 0,
      totalMwk: p1.sellPriceMwk + p2.sellPriceMwk - 500,
      profitMwk: p1.sellPriceMwk - p1.costPriceMwk + (p2.sellPriceMwk - p2.costPriceMwk) - 500,
      itemCount: 2,
      itemsSummary: `1x ${p1.name}, 1x ${p2.name}`,
      status: 'completed',
      createdAtMs: now - 1000 * 60 * 48,
    },
    {
      id: 'sale-1004',
      ownerId,
      receiptNo: 'KD-1044',
      paymentMethod: 'ngongole_credit',
      paymentRef: 'CREDIT',
      customerId: c1.id,
      customerName: c1.fullName,
      subtotalMwk: p1.sellPriceMwk,
      discountMwk: 0,
      vatMwk: 0,
      totalMwk: p1.sellPriceMwk,
      profitMwk: p1.sellPriceMwk - p1.costPriceMwk,
      itemCount: 1,
      itemsSummary: `1x ${p1.name}`,
      status: 'completed',
      createdAtMs: now - 1000 * 60 * 24,
    },
  ];

  const creditEntries: CreditEntry[] = [
    {
      id: 'ce-1',
      ownerId,
      customerId: c1.id,
      customerName: c1.fullName,
      entryType: 'credit_sale',
      channel: 'ngongole_credit',
      reference: 'KD-1044',
      amountMwk: p1.sellPriceMwk,
      note: `1x ${p1.name}`,
      createdAtMs: now - 1000 * 60 * 24,
    },
    {
      id: 'ce-2',
      ownerId,
      customerId: customers[1].id,
      customerName: customers[1].fullName,
      entryType: 'repayment',
      channel: 'airtel_money',
      reference: 'AM-771204',
      amountMwk: 15000,
      note: 'Partial payment via Airtel Money',
      createdAtMs: now - 1000 * 60 * 180,
    },
  ];

  const expenses: Expense[] = [
    {
      id: 'exp-1',
      ownerId,
      title: 'ESCOM Prepaid Power Units',
      category: 'escom_power',
      channel: 'cash',
      amountMwk: 5000,
      createdAtMs: now - 1000 * 60 * 210,
    },
    {
      id: 'exp-2',
      ownerId,
      title: 'Kabaza Delivery to Market',
      category: 'transport',
      channel: 'cash',
      amountMwk: 2500,
      createdAtMs: now - 1000 * 60 * 110,
    },
  ];

  return { shop, products, customers, sales, creditEntries, expenses, cashups: [] };
}

export interface ResellerPlan {
  id: string;
  name: string;
  audience: string;
  monthlyPriceMwk: number;
  setupFeeMwk: number;
  annualDiscountPct: number;
  limits: {
    branches: string;
    products: string;
    users: string;
    channels: string;
  };
  idealFor: string;
}

export const MALAWI_RESELLER_PLANS: ResellerPlan[] = [
  {
    id: 'starter',
    name: 'Starter Duka',
    audience: 'For single-counter retail shops',
    monthlyPriceMwk: 25000,
    setupFeeMwk: 35000,
    annualDiscountPct: 15,
    limits: {
      branches: '1 shop counter',
      products: 'Up to 500 SKUs',
      users: '1 owner + 1 cashier',
      channels: 'Cash, Airtel Money, Mpamba & Ngongole',
    },
    idealFor: 'Groceries, tuckshops, salons, and bottle stores in Lilongwe, Blantyre, and Mzuzu.',
  },
  {
    id: 'growth',
    name: 'Growth Pro',
    audience: 'For busy hardware, agro & pharmacy outlets',
    monthlyPriceMwk: 55000,
    setupFeeMwk: 65000,
    annualDiscountPct: 15,
    limits: {
      branches: 'Up to 3 counters',
      products: 'Unlimited SKUs',
      users: 'Owner + 5 staff accounts',
      channels: 'All mobile money, Mo626, MRA VAT & WhatsApp receipts',
    },
    idealFor: 'Hardware stores, agro-dealers, chemists, and spare-parts dealers needing tight credit control.',
  },
  {
    id: 'enterprise',
    name: 'Wholesale & Multi-Branch',
    audience: 'For distributors & regional depots',
    monthlyPriceMwk: 110000,
    setupFeeMwk: 120000,
    annualDiscountPct: 20,
    limits: {
      branches: 'Up to 10 branches',
      products: 'Unlimited SKUs + batch pricing',
      users: 'Unlimited staff & manager roles',
      channels: 'Consolidated cash-up, credit limits & priority support',
    },
    idealFor: 'Wholesale depots and multi-district retailers across Central, Southern & Northern regions.',
  },
];
