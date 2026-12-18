import {
  BarChart3,
  BookOpenCheck,
  BriefcaseBusiness,
  Calculator,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  X,
} from 'lucide-react';
import { Shop, WorkspaceView } from '../types';
import { formatBusinessTypeLabel } from '../utils/formatters';

interface SidebarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  shop: Shop | null;
  lowStockCount: number;
  overdueCount: number;
  isCloudMode: boolean;
  userEmail?: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  authBusy: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  shop,
  lowStockCount,
  overdueCount,
  isCloudMode,
  userEmail,
  onSignIn,
  onSignOut,
  authBusy,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: {
    id: WorkspaceView;
    label: string;
    icon: typeof BarChart3;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'pos', label: 'POS Counter', icon: ShoppingBag },
    { id: 'credit', label: 'Ngongole Credit', icon: BookOpenCheck, count: overdueCount > 0 ? overdueCount : undefined },
    { id: 'inventory', label: 'Inventory', icon: Package, count: lowStockCount > 0 ? lowStockCount : undefined },
    { id: 'cashup', label: 'Cash-Up & Expenses', icon: Calculator },
  ];

  const secondaryItems: {
    id: WorkspaceView;
    label: string;
    icon: typeof Settings;
  }[] = [
    { id: 'settings', label: 'Shop Settings', icon: Settings },
    { id: 'reseller', label: 'Sell KwachaDesk', icon: BriefcaseBusiness },
  ];

  const handleNav = (view: WorkspaceView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64 shrink-0">
      <div className="px-5 h-16 flex items-center justify-between border-b border-slate-200">
        <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          KwachaDesk
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 -mr-2 text-slate-500 hover:text-slate-900 rounded-lg"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {shop && (
        <div className="px-5 py-4 border-b border-slate-200">
          <div className="text-sm font-semibold text-slate-900 truncate">{shop.shopName}</div>
          <div className="mt-0.5 text-xs text-slate-500 truncate">
            {formatBusinessTypeLabel(shop.businessType)} · {shop.city || 'Malawi'}
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
        <div className="px-2 pb-1.5 text-xs font-medium text-slate-400">Daily Operations</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.count !== undefined && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active ? 'text-emerald-100' : 'text-amber-700'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-5 px-2 pb-1.5 text-xs font-medium text-slate-400">Business & Sales</div>
        {secondaryItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200">
        {isCloudMode ? (
          <div className="space-y-2.5">
            <div className="text-xs text-slate-500 truncate">
              Cloud Sync · {userEmail || 'Signed in'}
            </div>
            <button
              type="button"
              onClick={onSignOut}
              disabled={authBusy}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="text-xs text-slate-500">
              Demo Mode · Saved on this device
            </div>
            <button
              type="button"
              onClick={onSignIn}
              disabled={authBusy}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {authBusy ? 'Connecting...' : 'Sign in for Cloud Sync'}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 no-print">{sidebarContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
