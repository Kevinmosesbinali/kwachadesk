export type BusinessType = 'retail' | 'hardware' | 'agro' | 'pharmacy' | 'wholesale';

export type PaymentMethod =
  | 'cash'
  | 'airtel_money'
  | 'tnm_mpamba'
  | 'mo626_bank'
  | 'ngongole_credit';

export type ExpenseCategory =
  | 'escom_power'
  | 'transport'
  | 'stock_purchase'
  | 'wages'
  | 'rent'
  | 'other';

export type CustomerStatus = 'clear' | 'owing' | 'overdue';

export type WorkspaceView =
  | 'overview'
  | 'pos'
  | 'credit'
  | 'inventory'
  | 'cashup'
  | 'settings'
  | 'reseller';

export const BLUEPRINT_LIMITS = {
  idMax: 128,
  shopNameMin: 2,
  shopNameMax: 80,
  cityMax: 50,
  phoneMin: 7,
  phoneMax: 24,
  tpinMax: 20,
  merchantCodeMax: 24,
  skuMax: 32,
  productNameMax: 80,
  categoryMax: 40,
  unitMax: 24,
  customerNameMin: 2,
  customerNameMax: 80,
  locationMax: 60,
  dueDateMax: 20,
  receiptNoMax: 32,
  paymentRefMax: 40,
  itemsSummaryMax: 240,
  noteMax: 140,
  expenseTitleMin: 2,
  expenseTitleMax: 80,
  cashupNotesMax: 200,
} as const;

export interface Shop {
  id: string;
  ownerId: string;
  shopName: string;
  businessType: BusinessType;
  city: string;
  phone: string;
  tpin: string;
  vatEnabled: boolean;
  airtelMerchantCode: string;
  mpambaMerchantCode: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  ownerId: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  costPriceMwk: number;
  sellPriceMwk: number;
  stockQty: number;
  reorderLevel: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Customer {
  id: string;
  ownerId: string;
  fullName: string;
  phone: string;
  location: string;
  creditLimitMwk: number;
  balanceOwedMwk: number;
  dueDate: string;
  status: CustomerStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Sale {
  id: string;
  ownerId: string;
  receiptNo: string;
  paymentMethod: PaymentMethod;
  paymentRef: string;
  customerId: string;
  customerName: string;
  subtotalMwk: number;
  discountMwk: number;
  vatMwk: number;
  totalMwk: number;
  profitMwk: number;
  itemCount: number;
  itemsSummary: string;
  status: 'completed' | 'voided';
  createdAtMs: number;
}

export interface CreditEntry {
  id: string;
  ownerId: string;
  customerId: string;
  customerName: string;
  entryType: 'credit_sale' | 'repayment';
  channel: PaymentMethod;
  reference: string;
  amountMwk: number;
  note: string;
  createdAtMs: number;
}

export interface Expense {
  id: string;
  ownerId: string;
  title: string;
  category: ExpenseCategory;
  channel: Exclude<PaymentMethod, 'ngongole_credit'>;
  amountMwk: number;
  createdAtMs: number;
}

export interface Cashup {
  id: string;
  ownerId: string;
  shiftDate: string;
  expectedCashMwk: number;
  countedCashMwk: number;
  varianceMwk: number;
  mobileMoneyTotalMwk: number;
  bankTotalMwk: number;
  notes: string;
  createdAtMs: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
