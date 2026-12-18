import { Check } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { BLUEPRINT_LIMITS, BusinessType, Shop } from '../types';
import { formatBusinessTypeLabel } from '../utils/formatters';

interface SettingsViewProps {
  shop: Shop;
  isCloudMode: boolean;
  onUpdateShop: (updates: Partial<Omit<Shop, 'id' | 'ownerId'>>) => Promise<void>;
  onSwitchDemoPreset: (type: BusinessType) => void;
}

export function SettingsView({
  shop,
  isCloudMode,
  onUpdateShop,
  onSwitchDemoPreset,
}: SettingsViewProps) {
  const [shopName, setShopName] = useState(shop.shopName);
  const [businessType, setBusinessType] = useState<BusinessType>(shop.businessType);
  const [city, setCity] = useState(shop.city);
  const [phone, setPhone] = useState(shop.phone);
  const [tpin, setTpin] = useState(shop.tpin);
  const [vatEnabled, setVatEnabled] = useState(shop.vatEnabled);
  const [airtelMerchantCode, setAirtelMerchantCode] = useState(shop.airtelMerchantCode);
  const [mpambaMerchantCode, setMpambaMerchantCode] = useState(shop.mpambaMerchantCode);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onUpdateShop({
        shopName,
        businessType,
        city,
        phone,
        tpin,
        vatEnabled,
        airtelMerchantCode,
        mpambaMerchantCode,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const presets: { key: BusinessType; desc: string }[] = [
    { key: 'retail', desc: 'Lilongwe grocery & household staples (Pembe, Kukoma, Illovo, Airtime)' },
    { key: 'hardware', desc: 'Blantyre builders depot (Lafarge Cement, IBR Roofing, Paint, Nails)' },
    { key: 'agro', desc: 'Kasungu agro-dealer (NPK/UREA Fertilizer, Maize Seed, Sprayers)' },
    { key: 'pharmacy', desc: 'Mzuzu chemist (Coartem, Amoxicillin, ORS, Thermometers)' },
    { key: 'wholesale', desc: 'Ginnery Corner wholesale cartons, bales & crates' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Shop Profile, MRA Tax & Mobile Money Codes
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Printed on customer thermal receipts and WhatsApp payment reminders
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Shop Name</label>
              <input
                type="text"
                required
                minLength={BLUEPRINT_LIMITS.shopNameMin}
                maxLength={BLUEPRINT_LIMITS.shopNameMax}
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Sector</label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {(['retail', 'hardware', 'agro', 'pharmacy', 'wholesale'] as BusinessType[]).map(
                  (t) => (
                    <option key={t} value={t}>
                      {formatBusinessTypeLabel(t)}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Area & City</label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.cityMax}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Shop Phone</label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.phoneMax}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">MRA TPIN (Optional)</label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.tpinMax}
                value={tpin}
                onChange={(e) => setTpin(e.target.value)}
                placeholder="31048291"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Airtel Money Code</label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.merchantCodeMax}
                value={airtelMerchantCode}
                onChange={(e) => setAirtelMerchantCode(e.target.value)}
                placeholder="112408"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">TNM Mpamba Code</label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.merchantCodeMax}
                value={mpambaMerchantCode}
                onChange={(e) => setMpambaMerchantCode(e.target.value)}
                placeholder="782019"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={vatEnabled}
              onChange={(e) => setVatEnabled(e.target.checked)}
              className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span className="text-sm text-slate-700">
              Enable 16.5% MRA VAT by default on new POS receipts
            </span>
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
            >
              {saving ? 'Saving...' : 'Save Shop Settings'}
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <Check className="w-4 h-4" />
                Saved
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Industry Demo Switcher */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Malawi Client Demo Presets
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isCloudMode
              ? 'Demo presets are available when pitching prospects in Demo Mode.'
              : 'Switch the live demo catalog instantaneously when pitching different shop owners across Malawi.'}
          </p>
        </div>

        <div className="space-y-2.5">
          {presets.map((p) => {
            const active = shop.businessType === p.key && !isCloudMode;
            return (
              <button
                key={p.key}
                type="button"
                disabled={isCloudMode}
                onClick={() => {
                  onSwitchDemoPreset(p.key);
                  setBusinessType(p.key);
                }}
                className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                  active
                    ? 'border-emerald-700 bg-emerald-50'
                    : 'border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900">
                  {formatBusinessTypeLabel(p.key)}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">{p.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
