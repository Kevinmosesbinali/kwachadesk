import { FormEvent, useState } from 'react';
import { MALAWI_PRESETS } from '../data/malawiPresets';
import { BLUEPRINT_LIMITS, BusinessType } from '../types';
import { formatBusinessTypeLabel } from '../utils/formatters';

interface CloudShopSetupModalProps {
  onCreateShop: (input: {
    shopName: string;
    businessType: BusinessType;
    city: string;
    phone: string;
    seedStarter: boolean;
  }) => Promise<void>;
  onSignOut: () => void;
}

export function CloudShopSetupModal({
  onCreateShop,
  onSignOut,
}: CloudShopSetupModalProps) {
  const [businessType, setBusinessType] = useState<BusinessType>('retail');
  const [shopName, setShopName] = useState(MALAWI_PRESETS.retail.shopName);
  const [city, setCity] = useState(MALAWI_PRESETS.retail.city);
  const [phone, setPhone] = useState('+265 999 000 111');
  const [seedStarter, setSeedStarter] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleTypeChange = (nextType: BusinessType) => {
    setBusinessType(nextType);
    setShopName(MALAWI_PRESETS[nextType].shopName);
    setCity(MALAWI_PRESETS[nextType].city);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (shopName.trim().length < 2) return;
    setSaving(true);
    try {
      await onCreateShop({
        shopName,
        businessType,
        city,
        phone,
        seedStarter,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900">Set up your cloud shop</h2>
          <button
            type="button"
            onClick={onSignOut}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap"
          >
            Back to Demo
          </button>
        </div>
        <p className="mt-1.5 text-sm text-slate-600">
          Your products, Airtel Money / Mpamba totals, and Ngongole ledger will sync privately to your account.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Business Sector
            </label>
            <select
              value={businessType}
              onChange={(e) => handleTypeChange(e.target.value as BusinessType)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {(['retail', 'hardware', 'agro', 'pharmacy', 'wholesale'] as BusinessType[]).map((t) => (
                <option key={t} value={t}>
                  {formatBusinessTypeLabel(t)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Shop Name
            </label>
            <input
              type="text"
              required
              minLength={BLUEPRINT_LIMITS.shopNameMin}
              maxLength={BLUEPRINT_LIMITS.shopNameMax}
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="e.g. Kamuzu Rd Traders"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Area & District
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.cityMax}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Area 2, Lilongwe"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Shop Phone (+265)
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.phoneMax}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+265 999 000 111"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={seedStarter}
              onChange={(e) => setSeedStarter(e.target.checked)}
              className="mt-1 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span className="text-sm text-slate-700">
              Load 6 starter {formatBusinessTypeLabel(businessType).toLowerCase()} items and 2 sample customers so I can start testing right away.
            </span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors disabled:opacity-60"
          >
            {saving ? 'Creating Cloud Shop...' : 'Launch My Cloud Shop'}
          </button>
        </form>
      </div>
    </div>
  );
}
