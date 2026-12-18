import { Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  BLUEPRINT_LIMITS,
  Cashup,
  CreditEntry,
  Expense,
  ExpenseCategory,
  PaymentMethod,
  Sale,
} from '../types';
import {
  formatDateTime,
  formatExpenseCategoryLabel,
  formatMwk,
  formatPaymentLabel,
  isSameDay,
} from '../utils/formatters';

interface CashupViewProps {
  sales: Sale[];
  creditEntries: CreditEntry[];
  expenses: Expense[];
  cashups: Cashup[];
  onAddExpense: (input: {
    title: string;
    category: ExpenseCategory;
    channel: Exclude<PaymentMethod, 'ngongole_credit'>;
    amountMwk: number;
  }) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
  onSubmitCashup: (input: {
    shiftDate: string;
    expectedCashMwk: number;
    countedCashMwk: number;
    mobileMoneyTotalMwk: number;
    bankTotalMwk: number;
    notes: string;
  }) => Promise<void>;
}

export function CashupView({
  sales,
  creditEntries,
  expenses,
  cashups,
  onAddExpense,
  onDeleteExpense,
  onSubmitCashup,
}: CashupViewProps) {
  const now = Date.now();
  const todaySales = sales.filter((s) => s.status === 'completed' && isSameDay(s.createdAtMs, now));
  const todayRepayments = creditEntries.filter(
    (e) => e.entryType === 'repayment' && isSameDay(e.createdAtMs, now),
  );
  const todayExpenses = expenses.filter((e) => isSameDay(e.createdAtMs, now));

  const cashSales = todaySales
    .filter((s) => s.paymentMethod === 'cash')
    .reduce((sum, s) => sum + s.totalMwk, 0);
  const cashRepayments = todayRepayments
    .filter((r) => r.channel === 'cash')
    .reduce((sum, r) => sum + r.amountMwk, 0);
  const cashExpenses = todayExpenses
    .filter((e) => e.channel === 'cash')
    .reduce((sum, e) => sum + e.amountMwk, 0);

  const expectedCashMwk = Math.max(0, cashSales + cashRepayments - cashExpenses);

  const mobileMoneyTotalMwk =
    todaySales
      .filter((s) => s.paymentMethod === 'airtel_money' || s.paymentMethod === 'tnm_mpamba')
      .reduce((sum, s) => sum + s.totalMwk, 0) +
    todayRepayments
      .filter((r) => r.channel === 'airtel_money' || r.channel === 'tnm_mpamba')
      .reduce((sum, r) => sum + r.amountMwk, 0);

  const bankTotalMwk =
    todaySales
      .filter((s) => s.paymentMethod === 'mo626_bank')
      .reduce((sum, s) => sum + s.totalMwk, 0) +
    todayRepayments
      .filter((r) => r.channel === 'mo626_bank')
      .reduce((sum, r) => sum + r.amountMwk, 0);

  // Cashup form
  const [countedCash, setCountedCash] = useState(expectedCashMwk);
  const [cashupNotes, setCashupNotes] = useState('');
  const [savingCashup, setSavingCashup] = useState(false);

  // Expense form
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('escom_power');
  const [expChannel, setExpChannel] = useState<Exclude<PaymentMethod, 'ngongole_credit'>>('cash');
  const [expAmount, setExpAmount] = useState(0);
  const [savingExp, setSavingExp] = useState(false);

  const variance = countedCash - expectedCashMwk;

  const handleCloseShift = async (e: FormEvent) => {
    e.preventDefault();
    setSavingCashup(true);
    try {
      await onSubmitCashup({
        shiftDate: new Date().toISOString().slice(0, 10),
        expectedCashMwk,
        countedCashMwk: countedCash,
        mobileMoneyTotalMwk,
        bankTotalMwk,
        notes: cashupNotes,
      });
      setCashupNotes('');
    } finally {
      setSavingCashup(false);
    }
  };

  const handleLogExpense = async (e: FormEvent) => {
    e.preventDefault();
    if (expTitle.trim().length < 2 || expAmount <= 0) return;
    setSavingExp(true);
    try {
      await onAddExpense({
        title: expTitle,
        category: expCategory,
        channel: expChannel,
        amountMwk: expAmount,
      });
      setExpTitle('');
      setExpAmount(0);
    } finally {
      setSavingExp(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Shift Summary & Cash-Up Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              End-of-Day Cash Drawer Reconciliation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Compare physical MWK cash in drawer against recorded sales and payouts
            </p>
          </div>

          <div className="space-y-2 text-sm border-t border-b border-slate-200 py-4 font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="font-sans text-slate-600">Cash Sales Today</span>
              <span className="text-slate-900">+{formatMwk(cashSales)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-slate-600">Cash Ngongole Repayments</span>
              <span className="text-slate-900">+{formatMwk(cashRepayments)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-slate-600">Cash Drawer Payouts / Expenses</span>
              <span className="text-red-700">-{formatMwk(cashExpenses)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-slate-900">
              <span className="font-sans">Expected Cash in Drawer</span>
              <span>{formatMwk(expectedCashMwk)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500 pt-1">
              <span className="font-sans">Mobile Money Collected (Airtel + Mpamba)</span>
              <span>{formatMwk(mobileMoneyTotalMwk)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span className="font-sans">Mo626 / Bank Transfers</span>
              <span>{formatMwk(bankTotalMwk)}</span>
            </div>
          </div>

          <form onSubmit={handleCloseShift} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Actual Counted Cash (MWK)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={countedCash}
                  onChange={(e) => setCountedCash(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-700 mb-1">Drawer Variance</div>
                <div
                  className={`px-3 py-2 rounded-lg border font-mono text-sm font-semibold tabular-nums ${
                    variance === 0
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : variance > 0
                        ? 'border-sky-200 bg-sky-50 text-sky-800'
                        : 'border-red-200 bg-red-50 text-red-800'
                  }`}
                >
                  {variance > 0 ? `+${formatMwk(variance)} (Over)` : variance < 0 ? `${formatMwk(variance)} (Short)` : 'MWK 0 (Balanced)'}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Shift Notes (Optional)
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.cashupNotesMax}
                value={cashupNotes}
                onChange={(e) => setCashupNotes(e.target.value)}
                placeholder="e.g. Verified Airtel Money float with cashier Grace"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingCashup}
              className="w-full py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
            >
              {savingCashup ? 'Saving Shift Closure...' : 'Save End-of-Day Cash-Up'}
            </button>
          </form>
        </div>

        {/* Log Petty Cash / Shop Expense */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Shop Expenses & Petty Cash Payouts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Track ESCOM power units, delivery transport, wages, and supplier payouts
            </p>
          </div>

          <form onSubmit={handleLogExpense} className="space-y-3 border-b border-slate-200 pb-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  required
                  minLength={BLUEPRINT_LIMITS.expenseTitleMin}
                  maxLength={BLUEPRINT_LIMITS.expenseTitleMax}
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="e.g. ESCOM Prepaid Units"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Amount (MWK)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={expAmount || ''}
                  onChange={(e) => setExpAmount(Number(e.target.value) || 0)}
                  placeholder="5000"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="escom_power">ESCOM Units / Power</option>
                  <option value="transport">Transport & Delivery</option>
                  <option value="stock_purchase">Stock Purchase</option>
                  <option value="wages">Staff Wages / Lunch</option>
                  <option value="rent">Shop Rent & Levy</option>
                  <option value="other">Other Operating</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Paid From</label>
                <select
                  value={expChannel}
                  onChange={(e) =>
                    setExpChannel(e.target.value as Exclude<PaymentMethod, 'ngongole_credit'>)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="cash">Cash Drawer</option>
                  <option value="airtel_money">Airtel Money</option>
                  <option value="tnm_mpamba">TNM Mpamba</option>
                  <option value="mo626_bank">Mo626 / Bank</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingExp}
              className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {savingExp ? 'Saving...' : 'Record Expense'}
            </button>
          </form>

          <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
            {expenses.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-500">No expenses logged yet.</div>
            ) : (
              expenses.slice(0, 10).map((exp) => (
                <div key={exp.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 truncate">{exp.title}</div>
                    <div className="text-xs text-slate-500">
                      {formatExpenseCategoryLabel(exp.category)} · {formatPaymentLabel(exp.channel)} ·{' '}
                      {formatDateTime(exp.createdAtMs)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-semibold tabular-nums text-red-700">
                      -{formatMwk(exp.amountMwk)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(exp.id)}
                      className="p-1 text-slate-400 hover:text-red-700"
                      aria-label="Delete expense"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Saved Cash-Up History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Closed Shift Cash-Up History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4">Shift Date</th>
                <th className="py-2.5 px-4 text-right">Expected Cash</th>
                <th className="py-2.5 px-4 text-right">Counted Cash</th>
                <th className="py-2.5 px-4 text-right">Variance</th>
                <th className="py-2.5 px-4 text-right">Mobile Money</th>
                <th className="py-2.5 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {cashups.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No shifts closed yet. Use the form above at the end of the day.
                  </td>
                </tr>
              ) : (
                cashups.map((cu) => (
                  <tr key={cu.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono text-xs text-slate-900 whitespace-nowrap">
                      {cu.shiftDate}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {formatMwk(cu.expectedCashMwk)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      {formatMwk(cu.countedCashMwk)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums font-medium ${
                        cu.varianceMwk === 0
                          ? 'text-emerald-700'
                          : cu.varianceMwk < 0
                            ? 'text-red-700'
                            : 'text-sky-700'
                      }`}
                    >
                      {formatMwk(cu.varianceMwk)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      {formatMwk(cu.mobileMoneyTotalMwk)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{cu.notes || '—'}</td>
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
