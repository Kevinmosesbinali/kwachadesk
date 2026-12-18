import { Minus, Plus, Search, ShoppingCart, Trash2, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  BLUEPRINT_LIMITS,
  CartItem,
  Customer,
  PaymentMethod,
  Product,
  Sale,
  Shop,
} from '../types';
import { formatMwk, formatPaymentLabel } from '../utils/formatters';

interface PosTerminalViewProps {
  shop: Shop;
  products: Product[];
  customers: Customer[];
  onCompleteSale: (input: {
    cart: CartItem[];
    paymentMethod: PaymentMethod;
    paymentRef: string;
    discountMwk: number;
    applyVat: boolean;
    customerId?: string;
    dueDate?: string;
  }) => Promise<Sale | null>;
  onAddCustomer: (input: {
    fullName: string;
    phone: string;
    location: string;
    creditLimitMwk: number;
  }) => Promise<Customer>;
  onShowReceipt: (sale: Sale) => void;
}

export function PosTerminalView({
  shop,
  products,
  customers,
  onCompleteSale,
  onAddCustomer,
  onShowReceipt,
}: PosTerminalViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [paymentRef, setPaymentRef] = useState('');
  const [discountMwk, setDiscountMwk] = useState(0);
  const [applyVat, setApplyVat] = useState(shop.vatEnabled);
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id ?? '');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick customer inline creator for Ngongole
  const [showQuickCustomer, setShowQuickCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('+265 ');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category))).sort();
    return ['All', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [products, category, search]);

  const addToCart = (product: Product) => {
    setErrorMsg(null);
    if (product.stockQty <= 0) {
      setErrorMsg(`${product.name} is out of stock.`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stockQty) {
          setErrorMsg(`Only ${product.stockQty} ${product.unit} available.`);
          return prev;
        }
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setErrorMsg(null);
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.product.id !== productId) return c;
          const next = c.quantity + delta;
          if (next > c.product.stockQty) {
            setErrorMsg(`Max stock reached for ${c.product.name}.`);
            return c;
          }
          return { ...c, quantity: next };
        })
        .filter((c) => c.quantity > 0),
    );
  };

  const subtotalMwk = cart.reduce(
    (sum, item) => sum + item.product.sellPriceMwk * item.quantity,
    0,
  );
  const safeDiscount = Math.max(0, Math.min(subtotalMwk, discountMwk || 0));
  const afterDiscount = subtotalMwk - safeDiscount;
  const vatMwk = applyVat ? Math.round(afterDiscount * 0.165) : 0;
  const totalMwk = afterDiscount + vatMwk;

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  const handleQuickAddCustomer = async () => {
    if (newCustName.trim().length < 2 || newCustPhone.trim().length < 7) return;
    const created = await onAddCustomer({
      fullName: newCustName.trim(),
      phone: newCustPhone.trim(),
      location: shop.city || 'Malawi',
      creditLimitMwk: 100000,
    });
    setSelectedCustomerId(created.id);
    setShowQuickCustomer(false);
    setNewCustName('');
    setNewCustPhone('+265 ');
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'ngongole_credit' && !selectedCustomer) {
      setErrorMsg('Select or add a customer for Ngongole credit.');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const sale = await onCompleteSale({
        cart,
        paymentMethod,
        paymentRef,
        discountMwk: safeDiscount,
        applyVat,
        customerId: paymentMethod === 'ngongole_credit' ? selectedCustomer?.id : undefined,
        dueDate: paymentMethod === 'ngongole_credit' ? dueDate : undefined,
      });
      if (sale) {
        setCart([]);
        setPaymentRef('');
        setDiscountMwk(0);
        onShowReceipt(sale);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const methods: PaymentMethod[] = [
    'cash',
    'airtel_money',
    'tnm_mpamba',
    'mo626_bank',
    'ngongole_credit',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Catalog Search & Grid */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item name, SKU, or category..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              No matching products found.
            </div>
          ) : (
            filteredProducts.map((product) => {
              const outOfStock = product.stockQty <= 0;
              const lowStock = product.stockQty > 0 && product.stockQty <= product.reorderLevel;
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => addToCart(product)}
                  disabled={outOfStock}
                  className={`text-left bg-white border rounded-xl p-4 transition-colors ${
                    outOfStock
                      ? 'border-slate-200 opacity-55 cursor-not-allowed'
                      : 'border-slate-200 hover:border-emerald-600 cursor-pointer'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs text-slate-500 truncate">
                      {product.sku} · {product.category}
                    </span>
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        outOfStock
                          ? 'text-red-700 font-semibold'
                          : lowStock
                            ? 'text-amber-700 font-medium'
                            : 'text-slate-500'
                      }`}
                    >
                      {product.stockQty} {product.unit}
                    </span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-slate-900 line-clamp-2">
                    {product.name}
                  </div>
                  <div className="mt-3 font-mono text-base font-bold tabular-nums text-emerald-700">
                    {formatMwk(product.sellPriceMwk)}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Cart & Payment Checkout */}
      <div className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-5 lg:sticky lg:top-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-slate-700" />
            <h2 className="text-base font-semibold text-slate-900">Current Basket</h2>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setCart([])}
              className="text-xs font-medium text-slate-500 hover:text-red-700 whitespace-nowrap"
            >
              Clear All
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Tap any item on the left to start a sale.
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.product.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-slate-900 truncate">
                    {item.product.name}
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-500">
                    {formatMwk(item.product.sellPriceMwk)} × {item.quantity}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateQty(item.product.id, -1)}
                    className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center font-mono text-xs font-semibold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.product.id, 1)}
                    className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQty(item.product.id, -item.quantity)}
                    className="p-1.5 text-slate-400 hover:text-red-700"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Payment Method */}
        <div className="space-y-3 border-t border-slate-200 pt-4">
          <div className="text-xs font-medium text-slate-700">Payment Channel</div>
          <div className="grid grid-cols-2 gap-2">
            {methods.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPaymentMethod(m)}
                className={`px-3 py-2 rounded-lg border text-xs font-medium text-left transition-colors whitespace-nowrap truncate ${
                  paymentMethod === m
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                } ${m === 'ngongole_credit' ? 'col-span-2' : ''}`}
              >
                {formatPaymentLabel(m)}
              </button>
            ))}
          </div>

          {(paymentMethod === 'airtel_money' ||
            paymentMethod === 'tnm_mpamba' ||
            paymentMethod === 'mo626_bank') && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {formatPaymentLabel(paymentMethod)} Transaction ID
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.paymentRefMax}
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                placeholder={
                  paymentMethod === 'airtel_money'
                    ? 'e.g. AM-948210'
                    : paymentMethod === 'tnm_mpamba'
                      ? 'e.g. MP-310449'
                      : 'e.g. MO626-7712'
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              {paymentMethod === 'airtel_money' && shop.airtelMerchantCode && (
                <div className="mt-1 text-xs text-slate-500">
                  Merchant Code: <span className="font-mono">{shop.airtelMerchantCode}</span>
                </div>
              )}
              {paymentMethod === 'tnm_mpamba' && shop.mpambaMerchantCode && (
                <div className="mt-1 text-xs text-slate-500">
                  Merchant Code: <span className="font-mono">{shop.mpambaMerchantCode}</span>
                </div>
              )}
            </div>
          )}

          {paymentMethod === 'ngongole_credit' && (
            <div className="space-y-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700">
                  Credit Customer
                </label>
                <button
                  type="button"
                  onClick={() => setShowQuickCustomer((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Quick Add
                </button>
              </div>

              {showQuickCustomer ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Customer Full Name"
                    maxLength={BLUEPRINT_LIMITS.customerNameMax}
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="+265 999 ..."
                    maxLength={BLUEPRINT_LIMITS.phoneMax}
                    value={newCustPhone}
                    onChange={(e) => setNewCustPhone(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleQuickAddCustomer}
                    className="w-full py-1.5 rounded-md bg-slate-900 text-white text-xs font-medium"
                  >
                    Save Customer
                  </button>
                </div>
              ) : (
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs bg-white text-slate-900"
                >
                  {customers.length === 0 && <option value="">No customers yet</option>}
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} (Owed: {formatMwk(c.balanceOwedMwk)})
                    </option>
                  ))}
                </select>
              )}

              <div>
                <label className="block text-xs text-slate-600 mb-1">Repayment Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs bg-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Totals & Discounts */}
        <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Discount (MWK)</span>
            <input
              type="number"
              min={0}
              max={subtotalMwk}
              value={discountMwk || ''}
              onChange={(e) => setDiscountMwk(Number(e.target.value) || 0)}
              placeholder="0"
              className="w-28 px-2.5 py-1 rounded-md border border-slate-300 text-right font-mono text-xs tabular-nums"
            />
          </div>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-slate-600">Include MRA VAT (16.5%)</span>
            <input
              type="checkbox"
              checked={applyVat}
              onChange={(e) => setApplyVat(e.target.checked)}
              className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
          </label>

          <div className="pt-2 border-t border-slate-200 space-y-1 font-mono tabular-nums">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Subtotal</span>
              <span>{formatMwk(subtotalMwk)}</span>
            </div>
            {applyVat && (
              <div className="flex justify-between text-xs text-slate-500">
                <span>VAT (16.5%)</span>
                <span>{formatMwk(vatMwk)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-slate-900 pt-1">
              <span>Total Due</span>
              <span>{formatMwk(totalMwk)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            disabled={cart.length === 0 || submitting}
            className="w-full py-3 px-4 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors disabled:opacity-50"
          >
            {submitting ? 'Recording Sale...' : `Complete Sale · ${formatMwk(totalMwk)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
