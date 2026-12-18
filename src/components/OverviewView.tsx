import { ArrowRight, RotateCcw } from 'lucide-react';
import { Customer, Expense, Product, Sale, WorkspaceView } from '../types';
import {
  formatDateTime,
  formatMwk,
  formatPaymentLabel,
  isSameDay,
} from '../utils/formatters';

interface OverviewViewProps {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  expenses: Expense[];
  onNavigate: (view: WorkspaceView) => void;
  onVoidSale: (saleId: string) => void;
  onSelectReceipt: (sale: Sale) => void;
}

export function OverviewView({
  products,
  customers,
  sales,
  expenses,
  onNavigate,
  onVoidSale,
  onSelectReceipt,
}: OverviewViewProps) {
  const now = Date.now();
  const activeSales = sales.filter((s) => s.status === 'completed');
  const todaySales = activeSales.filter((s) => isSameDay(s.createdAtMs, now));
  const todayExpenses = expenses.filter((e) => isSameDay(e.createdAtMs, now));

  const todayRevenue = todaySales.reduce((sum, s) => sum + s.totalMwk, 0);
  const todayProfit = todaySales.reduce((sum, s) => sum + s.profitMwk, 0);
  const todayExpenseSum = todayExpenses.reduce((sum, e) => sum + e.amountMwk, 0);

  const cashTotal = todaySales
    .filter((s) => s.paymentMethod === 'cash')
    .reduce((sum, s) => sum + s.totalMwk, 0);
  const airtelTotal = todaySales
    .filter((s) => s.paymentMethod === 'airtel_money')
    .reduce((sum, s) => sum + s.totalMwk, 0);
  const mpambaTotal = todaySales
    .filter((s) => s.paymentMethod === 'tnm_mpamba')
    .reduce((sum, s) => sum + s.totalMwk, 0);
  const bankTotal = todaySales
    .filter((s) => s.paymentMethod === 'mo626_bank')
    .reduce((sum, s) => sum + s.totalMwk, 0);
  const creditTodayTotal = todaySales
    .filter((s) => s.paymentMethod === 'ngongole_credit')
    .reduce((sum, s) => sum + s.totalMwk, 0);

  const totalReceivables = customers.reduce((sum, c) => sum + c.balanceOwedMwk, 0);
  const overdueCustomers = customers.filter((c) => c.status === 'overdue');
  const lowStockProducts = products.filter((p) => p.stockQty <= p.reorderLevel);

  const channels = [
    { label: 'Cash (MWK)', amount: cashTotal, color: 'bg-emerald-600' },
    { label: 'Airtel Money', amount: airtelTotal, color: 'bg-red-600' },
    { label: 'TNM Mpamba', amount: mpambaTotal, color: 'bg-sky-600' },
    { label: 'Mo626 / Bank', amount: bankTotal, color: 'bg-slate-700' },
    { label: 'Ngongole (Credit)', amount: creditTodayTotal, color: 'bg-amber-600' },
  ];

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Today&apos;s Sales</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {formatMwk(todayRevenue)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {todaySales.length} completed receipts · Net profit {formatMwk(todayProfit)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Mobile Money Today</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {formatMwk(airtelTotal + mpambaTotal)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Airtel {formatMwk(airtelTotal)} · Mpamba {formatMwk(mpambaTotal)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Ngongole Owed to Shop</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {formatMwk(totalReceivables)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {customers.filter((c) => c.balanceOwedMwk > 0).length} active debtors ·{' '}
            <span className={overdueCustomers.length > 0 ? 'text-red-700 font-medium' : ''}>
              {overdueCustomers.length} overdue
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Stock & Petty Cash</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {lowStockProducts.length} Low SKUs
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {products.length} total items · Expenses today {formatMwk(todayExpenseSum)}
          </div>
        </div>
      </div>

      {/* Payment Channel Breakdown + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Today&apos;s Payment Channel Mix
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Live split across Cash, Airtel Money, TNM Mpamba, Mo626, and Customer Credit
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('cashup')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              Open Cash-Up
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-5 space-y-3.5">
            {channels.map((ch) => {
              const pct = todayRevenue > 0 ? Math.round((ch.amount / todayRevenue) * 100) : 0;
              return (
                <div key={ch.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700">{ch.label}</span>
                    <span className="font-mono tabular-nums text-slate-900">
                      {formatMwk(ch.amount)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${ch.color} rounded-full transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Reorder Alerts
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Items at or below reorder threshold
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              Manage Stock
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-100 flex-1">
            {lowStockProducts.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                All stock levels are healthy.
              </div>
            ) : (
              lowStockProducts.slice(0, 5).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {item.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {item.sku} · Reorder at {item.reorderLevel} {item.unit}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        item.stockQty === 0 ? 'text-red-700' : 'text-amber-700'
                      }`}
                    >
                      {item.stockQty} left
                    </div>
                    <div className="text-xs text-slate-500">
                      {item.stockQty === 0 ? 'Out of stock' : 'Low stock'}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Sales Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Counter Receipts</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any receipt to print or share via WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pos')}
            className="text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
          >
            Open POS Counter
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4">Receipt</th>
                <th className="py-2.5 px-4">Items & Customer</th>
                <th className="py-2.5 px-4">Channel</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Total (MWK)</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No sales recorded yet. Open the POS Counter to ring up your first sale.
                  </td>
                </tr>
              ) : (
                sales.slice(0, 10).map((sale) => (
                  <tr
                    key={sale.id}
                    className="hover:bg-slate-50 transition-colors cursor-pointer"
                    onClick={() => onSelectReceipt(sale)}
                  >
                    <td className="py-3 px-4 font-mono text-xs text-slate-900 whitespace-nowrap">
                      <div className="font-semibold">{sale.receiptNo}</div>
                      <div className="text-slate-500">{formatDateTime(sale.createdAtMs)}</div>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="text-slate-900 truncate">{sale.itemsSummary}</div>
                      <div className="text-xs text-slate-500 truncate">{sale.customerName}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                      <div>{formatPaymentLabel(sale.paymentMethod)}</div>
                      {sale.paymentRef && (
                        <div className="font-mono text-slate-500">{sale.paymentRef}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      {sale.status === 'completed' ? (
                        <span className="font-medium text-emerald-700">Completed</span>
                      ) : (
                        <span className="font-medium text-red-700">Voided</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {formatMwk(sale.totalMwk)}
                    </td>
                    <td
                      className="py-3 px-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {sale.status === 'completed' && (
                        <button
                          type="button"
                          onClick={() => onVoidSale(sale.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-700"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Void
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
