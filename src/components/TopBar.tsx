import { Menu, Plus } from 'lucide-react';
import { Shop, WorkspaceView } from '../types';

interface TopBarProps {
  activeView: WorkspaceView;
  shop: Shop | null;
  isCloudMode: boolean;
  onOpenMobileMenu: () => void;
  onQuickSale: () => void;
}

const VIEW_LABELS: Record<WorkspaceView, string> = {
  overview: 'Shop Overview',
  pos: 'POS Counter',
  credit: 'Ngongole Credit Book',
  inventory: 'Stock & Pricing',
  cashup: 'Daily Cash-Up & Expenses',
  settings: 'Shop Settings & Presets',
  reseller: 'Sell KwachaDesk in Malawi',
};

export function TopBar({
  activeView,
  shop,
  isCloudMode,
  onOpenMobileMenu,
  onQuickSale,
}: TopBarProps) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-8 shrink-0 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0 truncate">
          <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
            {shop ? shop.shopName : 'Workspace'}
          </span>
          <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1 className="font-semibold text-slate-900 truncate">
            {VIEW_LABELS[activeView]}
          </h1>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap shrink-0">
        <span>Currency: MWK</span>
        <span aria-hidden="true">·</span>
        <span>{isCloudMode ? 'Firestore Sync Active' : 'Interactive Demo'}</span>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {activeView !== 'pos' && (
          <button
            type="button"
            onClick={onQuickSale}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Sale
          </button>
        )}
      </div>
    </header>
  );
}
