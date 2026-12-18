import { Check, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { MALAWI_RESELLER_PLANS } from '../data/malawiPresets';
import { buildWhatsAppUrl, formatMwk } from '../utils/formatters';

export function ResellerKitView() {
  const [starterClients, setStarterClients] = useState(12);
  const [growthClients, setGrowthClients] = useState(6);
  const [enterpriseClients, setEnterpriseClients] = useState(2);
  const [prospectName, setProspectName] = useState('');
  const [prospectPhone, setProspectPhone] = useState('+265 ');
  const [selectedPlanId, setSelectedPlanId] = useState('growth');

  const monthlyRecurringMwk =
    starterClients * MALAWI_RESELLER_PLANS[0].monthlyPriceMwk +
    growthClients * MALAWI_RESELLER_PLANS[1].monthlyPriceMwk +
    enterpriseClients * MALAWI_RESELLER_PLANS[2].monthlyPriceMwk;

  const setupIncomeMwk =
    starterClients * MALAWI_RESELLER_PLANS[0].setupFeeMwk +
    growthClients * MALAWI_RESELLER_PLANS[1].setupFeeMwk +
    enterpriseClients * MALAWI_RESELLER_PLANS[2].setupFeeMwk;

  const annualRunRateMwk = monthlyRecurringMwk * 12;
  const selectedPlan =
    MALAWI_RESELLER_PLANS.find((p) => p.id === selectedPlanId) ?? MALAWI_RESELLER_PLANS[1];

  const pitchText = [
    `Moni ${prospectName || 'Boss'},`,
    `Ndikufuna ndikuwonetseni KwachaDesk — dongosolo la POS, Airtel Money / TNM Mpamba, ndi buku la Ngongole kwa mabizinesi a ku Malawi.`,
    `- Mudziwa ndalama za Cash vs Airtel Money vs Mpamba tsiku lililonse`,
    `- Mudzalandira ma WhatsApp reminders kwa anthu okhala ndi ngongole`,
    `- Mudzaona katundu amene akuperewera nthawi yomweyo`,
    `Plan: ${selectedPlan.name} (${formatMwk(selectedPlan.monthlyPriceMwk)}/month, Setup ${formatMwk(selectedPlan.setupFeeMwk)}).`,
    `Tiyeni tikumane kwa mphindi 10 ndikukuwonetsani pa foni kapena laptop!`,
  ].join('\n');

  const whatsappPitchUrl = buildWhatsAppUrl(prospectPhone, pitchText);

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Malawi Commercial Pricing & Reseller Calculator
        </h2>
        <p className="mt-1 text-sm text-slate-600 max-w-3xl">
          Use this page when pitching shop owners in Lilongwe, Blantyre, Mzuzu, Kasungu, or Zomba. Switch between industry presets in Shop Settings to demonstrate live inventory, Mobile Money tracking, and Ngongole reminders in front of the buyer.
        </p>
      </div>

      {/* 3 Pricing Tiers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {MALAWI_RESELLER_PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`bg-white rounded-xl p-6 flex flex-col justify-between border ${
              plan.id === 'growth' ? 'border-emerald-700' : 'border-slate-200'
            }`}
          >
            <div>
              <div className="text-xs font-medium text-emerald-700">{plan.audience}</div>
              <h3 className="mt-1 text-lg font-bold text-slate-900">{plan.name}</h3>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                  {formatMwk(plan.monthlyPriceMwk)}
                </span>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <div className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
                One-time setup & training: {formatMwk(plan.setupFeeMwk)}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 space-y-2.5 text-sm text-slate-700">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{plan.limits.branches}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{plan.limits.products}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{plan.limits.users}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{plan.limits.channels}</span>
                </div>
              </div>
            </div>

            <p className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500">
              {plan.idealFor}
            </p>
          </div>
        ))}
      </div>

      {/* Revenue Calculator + WhatsApp Proposal Sender */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Your Monthly Recurring Revenue Calculator
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Estimate your income as you onboard local Malawian SMEs
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Starter Duka Clients (MWK 25,000/mo)</span>
                <span className="font-mono tabular-nums">{starterClients} shops</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                value={starterClients}
                onChange={(e) => setStarterClients(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Growth Pro Clients (MWK 55,000/mo)</span>
                <span className="font-mono tabular-nums">{growthClients} shops</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                value={growthClients}
                onChange={(e) => setGrowthClients(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Wholesale & Multi-Branch (MWK 110,000/mo)</span>
                <span className="font-mono tabular-nums">{enterpriseClients} clients</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                value={enterpriseClients}
                onChange={(e) => setEnterpriseClients(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono tabular-nums">
            <div>
              <div className="font-sans text-xs text-slate-500">Monthly Recurring</div>
              <div className="mt-1 text-lg font-bold text-emerald-700">
                {formatMwk(monthlyRecurringMwk)}
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-slate-500">Setup Fees Total</div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                {formatMwk(setupIncomeMwk)}
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-slate-500">Annual Run Rate</div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                {formatMwk(annualRunRateMwk)}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Send Instant WhatsApp Pitch to a Shop Owner
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pre-fills a Chichewa + MWK proposal ready to send via WhatsApp
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Owner / Shop Name
              </label>
              <input
                type="text"
                value={prospectName}
                onChange={(e) => setProspectName(e.target.value)}
                placeholder="e.g. Mr. Banda (Area 2)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                WhatsApp Phone (+265)
              </label>
              <input
                type="text"
                value={prospectPhone}
                onChange={(e) => setProspectPhone(e.target.value)}
                placeholder="+265 999 123 456"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Recommended Tier
            </label>
            <select
              value={selectedPlanId}
              onChange={(e) => setSelectedPlanId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {MALAWI_RESELLER_PLANS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatMwk(p.monthlyPriceMwk)}/month
                </option>
              ))}
            </select>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
            {pitchText}
          </div>

          <a
            href={whatsappPitchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Open Pitch in WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
