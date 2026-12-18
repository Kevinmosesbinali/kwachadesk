import { MessageCircle, Printer, X } from 'lucide-react';
import { Customer, Sale, Shop } from '../types';
import {
  buildWhatsAppUrl,
  formatDateTime,
  formatMwk,
  formatPaymentLabel,
} from '../utils/formatters';

interface ReceiptModalProps {
  sale: Sale;
  shop: Shop;
  customer?: Customer;
  onClose: () => void;
}

export function ReceiptModal({ sale, shop, customer, onClose }: ReceiptModalProps) {
  const receiptMessage = [
    `*${shop.shopName}*`,
    shop.city ? `${shop.city}` : '',
    `Receipt: ${sale.receiptNo}`,
    `Date: ${formatDateTime(sale.createdAtMs)}`,
    `Items: ${sale.itemsSummary}`,
    sale.discountMwk > 0 ? `Discount: -${formatMwk(sale.discountMwk)}` : '',
    sale.vatMwk > 0 ? `MRA VAT (16.5%): ${formatMwk(sale.vatMwk)}` : '',
    `*Total: ${formatMwk(sale.totalMwk)}*`,
    `Paid via: ${formatPaymentLabel(sale.paymentMethod)}${sale.paymentRef ? ` (${sale.paymentRef})` : ''}`,
    `Zikomo kwambiri!`,
  ]
    .filter(Boolean)
    .join('\n');

  const targetPhone = customer?.phone || '';
  const whatsappHref = buildWhatsAppUrl(targetPhone, receiptMessage);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
      <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between no-print">
          <h3 className="text-sm font-semibold text-slate-900">
            Receipt {sale.receiptNo}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close receipt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 font-mono text-xs text-slate-800 space-y-4">
          <div className="text-center border-b border-dashed border-slate-300 pb-4">
            <div className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              {shop.shopName}
            </div>
            <div className="mt-0.5 text-slate-600">{shop.city}</div>
            {shop.phone && <div className="text-slate-600">{shop.phone}</div>}
            {shop.tpin && <div className="text-slate-600">TPIN: {shop.tpin}</div>}
          </div>

          <div className="space-y-1 border-b border-dashed border-slate-300 pb-3">
            <div className="flex justify-between">
              <span className="text-slate-500">Receipt No</span>
              <span className="font-semibold">{sale.receiptNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date</span>
              <span>{formatDateTime(sale.createdAtMs)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer</span>
              <span>{sale.customerName}</span>
            </div>
          </div>

          <div className="border-b border-dashed border-slate-300 pb-3">
            <div className="text-slate-500 mb-1">Items ({sale.itemCount})</div>
            <div className="text-slate-900 leading-relaxed">{sale.itemsSummary}</div>
          </div>

          <div className="space-y-1.5 tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span>{formatMwk(sale.subtotalMwk)}</span>
            </div>
            {sale.discountMwk > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatMwk(sale.discountMwk)}</span>
              </div>
            )}
            {sale.vatMwk > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-500">MRA VAT (16.5%)</span>
                <span>{formatMwk(sale.vatMwk)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>TOTAL</span>
              <span>{formatMwk(sale.totalMwk)}</span>
            </div>
            <div className="flex justify-between pt-1 text-slate-600">
              <span>Method</span>
              <span>
                {formatPaymentLabel(sale.paymentMethod)}
                {sale.paymentRef ? ` · ${sale.paymentRef}` : ''}
              </span>
            </div>
          </div>

          <div className="text-center text-slate-500 pt-2 border-t border-dashed border-slate-300">
            Zikomo kwambiri! Thank you for your business.
          </div>
        </div>

        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center gap-3 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print Receipt
          </button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Receipt
          </a>
        </div>
      </div>
    </div>
  );
}
