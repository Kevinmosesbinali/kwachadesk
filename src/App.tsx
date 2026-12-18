import { useState } from 'react';
import { CashupView } from './components/CashupView';
import { CloudShopSetupModal } from './components/CloudShopSetupModal';
import { CreditLedgerView } from './components/CreditLedgerView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InventoryView } from './components/InventoryView';
import { OverviewView } from './components/OverviewView';
import { PosTerminalView } from './components/PosTerminalView';
import { ReceiptModal } from './components/ReceiptModal';
import { ResellerKitView } from './components/ResellerKitView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { useShopStore } from './hooks/useShopStore';
import { Sale, WorkspaceView } from './types';

function WorkspaceApp() {
  const store = useShopStore();
  const [activeView, setActiveView] = useState<WorkspaceView>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<Sale | null>(null);

  if (!store.authReady || (store.isCloudMode && store.cloudLoading)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl px-6 py-5 text-sm text-slate-600">
          Loading KwachaDesk workspace...
        </div>
      </div>
    );
  }

  if (store.isCloudMode && store.needsCloudSetup) {
    return (
      <CloudShopSetupModal
        onCreateShop={store.createCloudShop}
        onSignOut={store.handleSignOut}
      />
    );
  }

  const lowStockCount = store.products.filter(
    (p) => p.stockQty <= p.reorderLevel,
  ).length;
  const overdueCount = store.customers.filter(
    (c) => c.status === 'overdue',
  ).length;

  const receiptCustomer = activeReceipt?.customerId
    ? store.customers.find((c) => c.id === activeReceipt.customerId)
    : undefined;

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        shop={store.shop}
        lowStockCount={lowStockCount}
        overdueCount={overdueCount}
        isCloudMode={store.isCloudMode}
        userEmail={store.user?.email}
        onSignIn={store.handleSignIn}
        onSignOut={store.handleSignOut}
        authBusy={store.authBusy}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeView={activeView}
          shop={store.shop}
          isCloudMode={store.isCloudMode}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickSale={() => setActiveView('pos')}
        />

        {store.authError && (
          <div className="mx-4 sm:mx-6 mt-4 px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {store.authError}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">
          {activeView === 'overview' && (
            <OverviewView
              products={store.products}
              customers={store.customers}
              sales={store.sales}
              expenses={store.expenses}
              onNavigate={setActiveView}
              onVoidSale={store.voidSale}
              onSelectReceipt={setActiveReceipt}
            />
          )}

          {activeView === 'pos' && store.shop && (
            <PosTerminalView
              shop={store.shop}
              products={store.products}
              customers={store.customers}
              onCompleteSale={store.completeSale}
              onAddCustomer={store.addCustomer}
              onShowReceipt={setActiveReceipt}
            />
          )}

          {activeView === 'credit' && store.shop && (
            <CreditLedgerView
              shop={store.shop}
              customers={store.customers}
              creditEntries={store.creditEntries}
              onAddCustomer={store.addCustomer}
              onRecordRepayment={store.recordRepayment}
            />
          )}

          {activeView === 'inventory' && (
            <InventoryView
              products={store.products}
              onAddProduct={store.addProduct}
              onUpdateProduct={store.updateProduct}
              onRestockProduct={store.restockProduct}
              onDeleteProduct={store.deleteProduct}
            />
          )}

          {activeView === 'cashup' && (
            <CashupView
              sales={store.sales}
              creditEntries={store.creditEntries}
              expenses={store.expenses}
              cashups={store.cashups}
              onAddExpense={store.addExpense}
              onDeleteExpense={store.deleteExpense}
              onSubmitCashup={store.submitCashup}
            />
          )}

          {activeView === 'settings' && store.shop && (
            <SettingsView
              key={store.shop.id + store.shop.businessType}
              shop={store.shop}
              isCloudMode={store.isCloudMode}
              onUpdateShop={store.updateShopProfile}
              onSwitchDemoPreset={store.loadDemoPreset}
            />
          )}

          {activeView === 'reseller' && <ResellerKitView />}
        </main>
      </div>

      {activeReceipt && store.shop && (
        <ReceiptModal
          sale={activeReceipt}
          shop={store.shop}
          customer={receiptCustomer}
          onClose={() => setActiveReceipt(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WorkspaceApp />
    </ErrorBoundary>
  );
}
