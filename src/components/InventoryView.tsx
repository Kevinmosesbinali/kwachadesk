import { Download, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { BLUEPRINT_LIMITS, Product } from '../types';
import { formatMwk } from '../utils/formatters';

interface InventoryViewProps {
  products: Product[];
  onAddProduct: (input: Omit<Product, 'id' | 'ownerId'>) => Promise<void>;
  onUpdateProduct: (productId: string, input: Omit<Product, 'id' | 'ownerId'>) => Promise<void>;
  onRestockProduct: (productId: string, addQty: number) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
}

export function InventoryView({
  products,
  onAddProduct,
  onUpdateProduct,
  onRestockProduct,
  onDeleteProduct,
}: InventoryViewProps) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'low'>('all');
  const [editing, setEditing] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Staples');
  const [unit, setUnit] = useState('piece');
  const [costPriceMwk, setCostPriceMwk] = useState(0);
  const [sellPriceMwk, setSellPriceMwk] = useState(0);
  const [stockQty, setStockQty] = useState(0);
  const [reorderLevel, setReorderLevel] = useState(10);

  const totalStockValue = products.reduce(
    (sum, p) => sum + p.costPriceMwk * p.stockQty,
    0,
  );
  const potentialRetailValue = products.reduce(
    (sum, p) => sum + p.sellPriceMwk * p.stockQty,
    0,
  );
  const lowCount = products.filter((p) => p.stockQty <= p.reorderLevel).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchFilter = filterMode === 'all' || p.stockQty <= p.reorderLevel;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchFilter && matchQ;
    });
  }, [products, search, filterMode]);

  const openAdd = () => {
    setEditing(null);
    setSku(`SKU-${Math.floor(100 + Math.random() * 900)}`);
    setName('');
    setCategory('Staples');
    setUnit('piece');
    setCostPriceMwk(0);
    setSellPriceMwk(0);
    setStockQty(10);
    setReorderLevel(5);
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setSku(p.sku);
    setName(p.name);
    setCategory(p.category);
    setUnit(p.unit);
    setCostPriceMwk(p.costPriceMwk);
    setSellPriceMwk(p.sellPriceMwk);
    setStockQty(p.stockQty);
    setReorderLevel(p.reorderLevel);
    setShowModal(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) return;
    setSaving(true);
    try {
      const payload = {
        sku,
        name,
        category,
        unit,
        costPriceMwk,
        sellPriceMwk,
        stockQty,
        reorderLevel,
      };
      if (editing) {
        await onUpdateProduct(editing.id, payload);
      } else {
        await onAddProduct(payload);
      }
      setShowModal(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadCsv = () => {
    const header = 'SKU,Product Name,Category,Unit,Cost (MWK),Selling (MWK),Stock Qty,Reorder Level\n';
    const rows = products
      .map(
        (p) =>
          `"${p.sku}","${p.name.replace(/"/g, '""')}","${p.category}","${p.unit}",${p.costPriceMwk},${p.sellPriceMwk},${p.stockQty},${p.reorderLevel}`,
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kwachadesk-stock-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Stock Cost Value</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {formatMwk(totalStockValue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">{products.length} active SKUs</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Retail Value on Shelf</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {formatMwk(potentialRetailValue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Projected gross margin {formatMwk(potentialRetailValue - totalStockValue)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Low / Out of Stock</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-amber-700">
            {lowCount} items
          </div>
          <div className="mt-1 text-xs text-slate-500">Need restocking soon</div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, product name, category..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                filterMode === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              All Items ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('low')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                filterMode === 'low' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Low Stock ({lowCount})
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4">Product</th>
                <th className="py-2.5 px-4 text-right">Buying Cost</th>
                <th className="py-2.5 px-4 text-right">Selling Price</th>
                <th className="py-2.5 px-4 text-right">Margin</th>
                <th className="py-2.5 px-4 text-right">In Stock</th>
                <th className="py-2.5 px-4 text-right">Quick Restock & Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No inventory items found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const marginPct =
                    p.sellPriceMwk > 0
                      ? Math.round(((p.sellPriceMwk - p.costPriceMwk) / p.sellPriceMwk) * 100)
                      : 0;
                  const isOut = p.stockQty === 0;
                  const isLow = p.stockQty > 0 && p.stockQty <= p.reorderLevel;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{p.name}</div>
                        <div className="text-xs text-slate-500">
                          {p.sku} · {p.category} · {p.unit}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {formatMwk(p.costPriceMwk)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {formatMwk(p.sellPriceMwk)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {marginPct}%
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div
                          className={`font-mono font-semibold tabular-nums ${
                            isOut ? 'text-red-700' : isLow ? 'text-amber-700' : 'text-slate-900'
                          }`}
                        >
                          {p.stockQty}
                        </div>
                        <div className="text-xs text-slate-500">
                          {isOut ? 'Out of stock' : isLow ? 'Low stock' : `Min ${p.reorderLevel}`}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onRestockProduct(p.id, 10)}
                            className="px-2.5 py-1 rounded-md border border-slate-200 text-xs font-mono font-medium text-slate-700 hover:bg-slate-100"
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                            aria-label="Edit product"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(p.id)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50"
                            aria-label="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">
                {editing ? 'Edit Product' : 'Add Product'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">SKU</label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.skuMax}
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.productNameMax}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.categoryMax}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Unit</label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.unitMax}
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="50kg bag, bottle, pack"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Buying Cost (MWK)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={costPriceMwk}
                    onChange={(e) => setCostPriceMwk(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Selling Price (MWK)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={sellPriceMwk}
                    onChange={(e) => setSellPriceMwk(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Opening Stock Qty</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={stockQty}
                    onChange={(e) => setStockQty(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Reorder Alert Level</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
              >
                {saving ? 'Saving...' : editing ? 'Update Product' : 'Save Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
