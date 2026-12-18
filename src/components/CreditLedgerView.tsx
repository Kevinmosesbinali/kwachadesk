import { MessageCircle, Plus, Search, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import {
  BLUEPRINT_LIMITS,
  CreditEntry,
  Customer,
  PaymentMethod,
  Shop,
} from '../types';
import {
  buildWhatsAppUrl,
  formatDateTime,
  formatMwk,
  formatPaymentLabel,
} from '../utils/formatters';

interface CreditLedgerViewProps {
  shop: Shop;
  customers: Customer[];
  creditEntries: CreditEntry[];
  onAddCustomer: (input: {
    fullName: string;
    phone: string;
    location: string;
    creditLimitMwk: number;
    balanceOwedMwk?: number;
    dueDate?: string;
  }) => Promise<Customer>;
  onRecordRepayment: (input: {
    customerId: string;
    amountMwk: number;
    channel: Exclude<PaymentMethod, 'ngongole_credit'>;
    reference: string;
    note: string;
  }) => Promise<void>;
}

export function CreditLedgerView({
  shop,
  customers,
  creditEntries,
  onAddCustomer,
  onRecordRepayment,
}: CreditLedgerViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'owing' | 'overdue' | 'clear'>('all');
  const [reminderLang, setReminderLang] = useState<'chichewa' | 'english'>('chichewa');

  // Add Customer Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+265 ');
  const [location, setLocation] = useState('');
  const [creditLimit, setCreditLimit] = useState(100000);
  const [openingBalance, setOpeningBalance] = useState(0);
  const [dueDate, setDueDate] = useState('');

  // Repayment Modal
  const [repayTarget, setRepayTarget] = useState<Customer | null>(null);
  const [repayAmount, setRepayAmount] = useState(0);
  const [repayChannel, setRepayChannel] = useState<Exclude<PaymentMethod, 'ngongole_credit'>>('airtel_money');
  const [repayRef, setRepayRef] = useState('');
  const [repayNote, setRepayNote] = useState('');
  const [saving, setSaving] = useState(false);

  const totalOwed = customers.reduce((sum, c) => sum + c.balanceOwedMwk, 0);
  const overdueTotal = customers
    .filter((c) => c.status === 'overdue')
    .reduce((sum, c) => sum + c.balanceOwedMwk, 0);
  const totalCollected = creditEntries
    .filter((e) => e.entryType === 'repayment')
    .reduce((sum, e) => sum + e.amountMwk, 0);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      const matchQuery =
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [customers, statusFilter, search]);

  const buildReminderHref = (c: Customer) => {
    const payDetails = [
      shop.airtelMerchantCode ? `Airtel Money Merchant: ${shop.airtelMerchantCode}` : '',
      shop.mpambaMerchantCode ? `TNM Mpamba Merchant: ${shop.mpambaMerchantCode}` : '',
    ]
      .filter(Boolean)
      .join(' / ');

    const msg =
      reminderLang === 'chichewa'
        ? `Moni ${c.fullName}, tikukukumbutsani mokondwa za ngongole yanu ya ${formatMwk(c.balanceOwedMwk)} ku ${shop.shopName}${c.dueDate ? ` (tsiku lomaliza: ${c.dueDate})` : ''}. ${payDetails ? `Mutha kutumiza kudzera pa ${payDetails}. ` : ''}Zikomo!`
        : `Hello ${c.fullName}, this is a friendly reminder regarding your balance of ${formatMwk(c.balanceOwedMwk)} at ${shop.shopName}${c.dueDate ? ` (due ${c.dueDate})` : ''}. ${payDetails ? `You may pay via ${payDetails}. ` : ''}Thank you!`;

    return buildWhatsAppUrl(c.phone, msg);
  };

  const handleCreateCustomer = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2 || phone.trim().length < 7) return;
    setSaving(true);
    try {
      await onAddCustomer({
        fullName,
        phone,
        location,
        creditLimitMwk: creditLimit,
        balanceOwedMwk: openingBalance,
        dueDate,
      });
      setShowAddModal(false);
      setFullName('');
      setPhone('+265 ');
      setLocation('');
      setOpeningBalance(0);
      setDueDate('');
    } finally {
      setSaving(false);
    }
  };

  const openRepay = (customer: Customer) => {
    setRepayTarget(customer);
    setRepayAmount(customer.balanceOwedMwk);
    setRepayChannel('airtel_money');
    setRepayRef('');
    setRepayNote('');
  };

  const handleSubmitRepay = async (e: FormEvent) => {
    e.preventDefault();
    if (!repayTarget || repayAmount <= 0) return;
    setSaving(true);
    try {
      await onRecordRepayment({
        customerId: repayTarget.id,
        amountMwk: repayAmount,
        channel: repayChannel,
        reference: repayRef,
        note: repayNote,
      });
      setRepayTarget(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top 3 KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Ngongole Outstanding</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {formatMwk(totalOwed)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Across {customers.filter((c) => c.balanceOwedMwk > 0).length} active accounts
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Overdue Balances</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-red-700">
            {formatMwk(overdueTotal)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {customers.filter((c) => c.status === 'overdue').length} overdue accounts needing follow-up
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Repayments Logged</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {formatMwk(totalCollected)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Recovered via Cash, Airtel Money & Mpamba
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, +265 phone, or area..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {(['all', 'owing', 'overdue', 'clear'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setReminderLang('chichewa')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                reminderLang === 'chichewa' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Chichewa SMS
            </button>
            <button
              type="button"
              onClick={() => setReminderLang('english')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                reminderLang === 'english' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              English SMS
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Customer
          </button>
        </div>
      </div>

      {/* Customer Accounts Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4">Customer & Phone</th>
                <th className="py-2.5 px-4">Location</th>
                <th className="py-2.5 px-4">Status & Due</th>
                <th className="py-2.5 px-4 text-right">Credit Limit</th>
                <th className="py-2.5 px-4 text-right">Balance Owed</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No customer credit accounts match your filter.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{c.fullName}</div>
                      <div className="text-xs font-mono text-slate-500">{c.phone}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{c.location || '—'}</td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      <div
                        className={`font-medium ${
                          c.status === 'overdue'
                            ? 'text-red-700'
                            : c.status === 'owing'
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        {c.status === 'overdue'
                          ? 'Overdue'
                          : c.status === 'owing'
                            ? 'Owing'
                            : 'Clear'}
                      </div>
                      {c.dueDate && <div className="text-slate-500">Due {c.dueDate}</div>}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {formatMwk(c.creditLimitMwk)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {formatMwk(c.balanceOwedMwk)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {c.balanceOwedMwk > 0 && (
                          <>
                            <a
                              href={buildReminderHref(c)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                              Remind
                            </a>
                            <button
                              type="button"
                              onClick={() => openRepay(c)}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                            >
                              Receive Payment
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Credit Ledger Activity */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Recent Credit & Repayment Log</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {creditEntries.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No Ngongole transactions logged yet.
            </div>
          ) : (
            creditEntries.slice(0, 8).map((entry) => (
              <div key={entry.id} className="px-5 py-3 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <div className="font-medium text-slate-900 truncate">
                    {entry.customerName} ·{' '}
                    <span className="font-normal text-slate-600">{entry.note}</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {formatDateTime(entry.createdAtMs)} · {formatPaymentLabel(entry.channel)}
                    {entry.reference ? ` · Ref: ${entry.reference}` : ''}
                  </div>
                </div>
                <div
                  className={`font-mono font-semibold tabular-nums whitespace-nowrap ${
                    entry.entryType === 'repayment' ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {entry.entryType === 'repayment' ? '+' : '-'}
                  {formatMwk(entry.amountMwk)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">Add Ngongole Customer</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCustomer} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  minLength={BLUEPRINT_LIMITS.customerNameMin}
                  maxLength={BLUEPRINT_LIMITS.customerNameMax}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone (+265)</label>
                  <input
                    type="text"
                    required
                    minLength={BLUEPRINT_LIMITS.phoneMin}
                    maxLength={BLUEPRINT_LIMITS.phoneMax}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Area / Location</label>
                  <input
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.locationMax}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Area 25"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Credit Limit (MWK)</label>
                  <input
                    type="number"
                    min={0}
                    value={creditLimit}
                    onChange={(e) => setCreditLimit(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Opening Owed (MWK)</label>
                  <input
                    type="number"
                    min={0}
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Due Date (Optional)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
              >
                {saving ? 'Saving...' : 'Save Customer Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Record Repayment Modal */}
      {repayTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Record Repayment</h3>
                <p className="text-xs text-slate-500">
                  {repayTarget.fullName} · Owed {formatMwk(repayTarget.balanceOwedMwk)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRepayTarget(null)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitRepay} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Amount Paid (MWK)</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={repayTarget.balanceOwedMwk}
                  value={repayAmount}
                  onChange={(e) => setRepayAmount(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Payment Channel</label>
                <select
                  value={repayChannel}
                  onChange={(e) =>
                    setRepayChannel(e.target.value as Exclude<PaymentMethod, 'ngongole_credit'>)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="airtel_money">Airtel Money</option>
                  <option value="tnm_mpamba">TNM Mpamba</option>
                  <option value="cash">Cash (MWK)</option>
                  <option value="mo626_bank">Mo626 / Bank</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Transaction Reference</label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.paymentRefMax}
                  value={repayRef}
                  onChange={(e) => setRepayRef(e.target.value)}
                  placeholder="e.g. AM-941022"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Note (Optional)</label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.noteMax}
                  value={repayNote}
                  onChange={(e) => setRepayNote(e.target.value)}
                  placeholder="Part payment"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
              >
                {saving ? 'Recording...' : `Confirm ${formatMwk(repayAmount)} Repayment`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
