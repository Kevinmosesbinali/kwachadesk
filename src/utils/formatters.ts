import { BusinessType, ExpenseCategory, PaymentMethod } from '../types';

export function formatMwk(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const sign = safe < 0 ? '-' : '';
  return `${sign}MWK ${Math.abs(safe).toLocaleString('en-US')}`;
}

export function formatCompactMwk(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}MWK ${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 100_000) {
    return `${sign}MWK ${(abs / 1_000).toFixed(0)}k`;
  }
  return formatMwk(amount);
}

export function formatDateTime(ms: number): string {
  return new Date(ms).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPaymentLabel(method: PaymentMethod): string {
  switch (method) {
    case 'cash':
      return 'Cash (MWK)';
    case 'airtel_money':
      return 'Airtel Money';
    case 'tnm_mpamba':
      return 'TNM Mpamba';
    case 'mo626_bank':
      return 'Mo626 / Bank';
    case 'ngongole_credit':
      return 'Ngongole (Credit)';
  }
}

export function formatBusinessTypeLabel(type: BusinessType): string {
  switch (type) {
    case 'retail':
      return 'Retail & Grocery';
    case 'hardware':
      return 'Hardware & Building';
    case 'agro':
      return 'Agro-Dealer & Inputs';
    case 'pharmacy':
      return 'Pharmacy & Chemist';
    case 'wholesale':
      return 'Wholesale Depot';
  }
}

export function formatExpenseCategoryLabel(category: ExpenseCategory): string {
  switch (category) {
    case 'escom_power':
      return 'ESCOM Units / Power';
    case 'transport':
      return 'Transport & Delivery';
    case 'stock_purchase':
      return 'Stock Purchase';
    case 'wages':
      return 'Staff Wages / Lunch';
    case 'rent':
      return 'Shop Rent & Levy';
    case 'other':
      return 'Other Operating';
  }
}

export function normalizeMalawiPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('265')) return digits;
  if (digits.startsWith('0') && digits.length >= 9) {
    return `265${digits.slice(1)}`;
  }
  if (digits.length === 9) {
    return `265${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeMalawiPhone(phone);
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export function isSameDay(msA: number, msB: number): boolean {
  const a = new Date(msA);
  const b = new Date(msB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}
