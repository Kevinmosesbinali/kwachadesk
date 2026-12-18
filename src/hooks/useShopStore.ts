import { useCallback, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { MALAWI_PRESETS, createDemoSeedData } from '../data/malawiPresets';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import {
  BLUEPRINT_LIMITS,
  BusinessType,
  CartItem,
  Cashup,
  CreditEntry,
  Customer,
  CustomerStatus,
  Expense,
  ExpenseCategory,
  PaymentMethod,
  Product,
  Sale,
  Shop,
} from '../types';
import { clampStr } from '../utils/formatters';

const DEMO_STORAGE_KEY = 'kwachadesk_demo_v1';

interface LocalDemoState {
  shop: Shop;
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  creditEntries: CreditEntry[];
  expenses: Expense[];
  cashups: Cashup[];
}

function loadLocalDemo(): LocalDemoState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalDemoState;
      if (parsed && parsed.shop && Array.isArray(parsed.products)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh demo seed
  }
  return createDemoSeedData('demo-owner', 'retail');
}

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export function useShopStore() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Cloud state
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudShop, setCloudShop] = useState<Shop | null>(null);
  const [needsCloudSetup, setNeedsCloudSetup] = useState(false);
  const [cloudProducts, setCloudProducts] = useState<Product[]>([]);
  const [cloudCustomers, setCloudCustomers] = useState<Customer[]>([]);
  const [cloudSales, setCloudSales] = useState<Sale[]>([]);
  const [cloudCreditEntries, setCloudCreditEntries] = useState<CreditEntry[]>([]);
  const [cloudExpenses, setCloudExpenses] = useState<Expense[]>([]);
  const [cloudCashups, setCloudCashups] = useState<Cashup[]>([]);

  // Local Demo state (used when signed out)
  const [demoState, setDemoState] = useState<LocalDemoState>(() => loadLocalDemo());

  useEffect(() => {
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoState));
    } catch {
      // Ignore storage quota errors
    }
  }, [demoState]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid ?? null;
  const isCloudMode = Boolean(uid);

  // Fetch user's shop when signed in
  useEffect(() => {
    if (!authReady || !uid) {
      setCloudShop(null);
      setNeedsCloudSetup(false);
      setCloudProducts([]);
      setCloudCustomers([]);
      setCloudSales([]);
      setCloudCreditEntries([]);
      setCloudExpenses([]);
      setCloudCashups([]);
      return;
    }

    let cancelled = false;
    setCloudLoading(true);
    const shopsPath = 'shops';
    const q = query(collection(db, shopsPath), where('ownerId', '==', uid), limit(1));

    getDocs(q)
      .then((snap) => {
        if (cancelled) return;
        if (snap.empty) {
          setCloudShop(null);
          setNeedsCloudSetup(true);
        } else {
          const d = snap.docs[0];
          const data = d.data();
          setCloudShop({
            id: d.id,
            ownerId: String(data.ownerId),
            shopName: String(data.shopName),
            businessType: data.businessType as BusinessType,
            city: String(data.city || ''),
            phone: String(data.phone || ''),
            tpin: String(data.tpin || ''),
            vatEnabled: Boolean(data.vatEnabled),
            airtelMerchantCode: String(data.airtelMerchantCode || ''),
            mpambaMerchantCode: String(data.mpambaMerchantCode || ''),
          });
          setNeedsCloudSetup(false);
        }
        setCloudLoading(false);
      })
      .catch((error) => {
        if (!cancelled) {
          setCloudLoading(false);
          handleFirestoreError(error, OperationType.LIST, shopsPath);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, uid]);

  const cloudShopId = cloudShop?.id ?? null;

  // Live Firestore subscriptions strictly gated on authReady + uid + cloudShopId
  useEffect(() => {
    if (!authReady || !uid || !cloudShopId) return;

    const prodPath = `shops/${cloudShopId}/products`;
    const unsubProducts = onSnapshot(
      query(collection(db, prodPath), where('ownerId', '==', uid), limit(120)),
      (snap) => {
        setCloudProducts(
          snap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              ownerId: String(x.ownerId),
              sku: String(x.sku),
              name: String(x.name),
              category: String(x.category),
              unit: String(x.unit),
              costPriceMwk: Number(x.costPriceMwk),
              sellPriceMwk: Number(x.sellPriceMwk),
              stockQty: Number(x.stockQty),
              reorderLevel: Number(x.reorderLevel),
            };
          }),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, prodPath),
    );

    const custPath = `shops/${cloudShopId}/customers`;
    const unsubCustomers = onSnapshot(
      query(collection(db, custPath), where('ownerId', '==', uid), limit(120)),
      (snap) => {
        setCloudCustomers(
          snap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              ownerId: String(x.ownerId),
              fullName: String(x.fullName),
              phone: String(x.phone),
              location: String(x.location || ''),
              creditLimitMwk: Number(x.creditLimitMwk),
              balanceOwedMwk: Number(x.balanceOwedMwk),
              dueDate: String(x.dueDate || ''),
              status: x.status as CustomerStatus,
            };
          }),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, custPath),
    );

    const salesPath = `shops/${cloudShopId}/sales`;
    const unsubSales = onSnapshot(
      query(collection(db, salesPath), where('ownerId', '==', uid), orderBy('createdAt', 'desc'), limit(100)),
      (snap) => {
        setCloudSales(
          snap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              ownerId: String(x.ownerId),
              receiptNo: String(x.receiptNo),
              paymentMethod: x.paymentMethod as PaymentMethod,
              paymentRef: String(x.paymentRef || ''),
              customerId: String(x.customerId || ''),
              customerName: String(x.customerName || 'Walk-in Customer'),
              subtotalMwk: Number(x.subtotalMwk),
              discountMwk: Number(x.discountMwk),
              vatMwk: Number(x.vatMwk),
              totalMwk: Number(x.totalMwk),
              profitMwk: Number(x.profitMwk),
              itemCount: Number(x.itemCount),
              itemsSummary: String(x.itemsSummary),
              status: x.status as 'completed' | 'voided',
              createdAtMs: toMillis(x.createdAt),
            };
          }),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, salesPath),
    );

    const cePath = `shops/${cloudShopId}/creditEntries`;
    const unsubCredit = onSnapshot(
      query(collection(db, cePath), where('ownerId', '==', uid), orderBy('createdAt', 'desc'), limit(100)),
      (snap) => {
        setCloudCreditEntries(
          snap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              ownerId: String(x.ownerId),
              customerId: String(x.customerId),
              customerName: String(x.customerName),
              entryType: x.entryType as 'credit_sale' | 'repayment',
              channel: x.channel as PaymentMethod,
              reference: String(x.reference || ''),
              amountMwk: Number(x.amountMwk),
              note: String(x.note || ''),
              createdAtMs: toMillis(x.createdAt),
            };
          }),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, cePath),
    );

    const expPath = `shops/${cloudShopId}/expenses`;
    const unsubExpenses = onSnapshot(
      query(collection(db, expPath), where('ownerId', '==', uid), orderBy('createdAt', 'desc'), limit(100)),
      (snap) => {
        setCloudExpenses(
          snap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              ownerId: String(x.ownerId),
              title: String(x.title),
              category: x.category as ExpenseCategory,
              channel: x.channel as Exclude<PaymentMethod, 'ngongole_credit'>,
              amountMwk: Number(x.amountMwk),
              createdAtMs: toMillis(x.createdAt),
            };
          }),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, expPath),
    );

    const cashupPath = `shops/${cloudShopId}/cashups`;
    const unsubCashups = onSnapshot(
      query(collection(db, cashupPath), where('ownerId', '==', uid), orderBy('createdAt', 'desc'), limit(30)),
      (snap) => {
        setCloudCashups(
          snap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              ownerId: String(x.ownerId),
              shiftDate: String(x.shiftDate),
              expectedCashMwk: Number(x.expectedCashMwk),
              countedCashMwk: Number(x.countedCashMwk),
              varianceMwk: Number(x.varianceMwk),
              mobileMoneyTotalMwk: Number(x.mobileMoneyTotalMwk),
              bankTotalMwk: Number(x.bankTotalMwk),
              notes: String(x.notes || ''),
              createdAtMs: toMillis(x.createdAt),
            };
          }),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, cashupPath),
    );

    return () => {
      unsubProducts();
      unsubCustomers();
      unsubSales();
      unsubCredit();
      unsubExpenses();
      unsubCashups();
    };
  }, [authReady, uid, cloudShopId]);

  // Active data getters
  const shop = isCloudMode ? cloudShop : demoState.shop;
  const products = isCloudMode ? cloudProducts : demoState.products;
  const customers = isCloudMode ? cloudCustomers : demoState.customers;
  const sales = isCloudMode ? cloudSales : demoState.sales;
  const creditEntries = isCloudMode ? cloudCreditEntries : demoState.creditEntries;
  const expenses = isCloudMode ? cloudExpenses : demoState.expenses;
  const cashups = isCloudMode ? cloudCashups : demoState.cashups;

  // Auth actions
  const handleSignIn = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOutUser();
    } finally {
      setAuthBusy(false);
    }
  }, []);

  // Create Cloud Shop (explicit user action on first cloud sign-in)
  const createCloudShop = useCallback(
    async (input: {
      shopName: string;
      businessType: BusinessType;
      city: string;
      phone: string;
      seedStarter: boolean;
    }) => {
      if (!uid) return;
      const shopId = `shop_${uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40)}`;
      const preset = MALAWI_PRESETS[input.businessType];
      const newShop: Shop = {
        id: shopId,
        ownerId: uid,
        shopName: clampStr(input.shopName, BLUEPRINT_LIMITS.shopNameMax) || preset.shopName,
        businessType: input.businessType,
        city: clampStr(input.city, BLUEPRINT_LIMITS.cityMax),
        phone: clampStr(input.phone, BLUEPRINT_LIMITS.phoneMax),
        tpin: '',
        vatEnabled: false,
        airtelMerchantCode: '',
        mpambaMerchantCode: '',
      };

      const shopPath = `shops/${shopId}`;
      try {
        await setDoc(doc(db, 'shops', shopId), {
          ownerId: uid,
          shopName: newShop.shopName,
          businessType: newShop.businessType,
          city: newShop.city,
          phone: newShop.phone,
          tpin: newShop.tpin,
          vatEnabled: newShop.vatEnabled,
          airtelMerchantCode: newShop.airtelMerchantCode,
          mpambaMerchantCode: newShop.mpambaMerchantCode,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (input.seedStarter) {
          const batch = writeBatch(db);
          // Seed up to 6 starter items + 2 sample customers (<= 8 docs total)
          preset.products.slice(0, 6).forEach((p, idx) => {
            const pid = makeId(`p${idx}`);
            batch.set(doc(db, 'shops', shopId, 'products', pid), {
              ownerId: uid,
              sku: clampStr(p.sku, BLUEPRINT_LIMITS.skuMax),
              name: clampStr(p.name, BLUEPRINT_LIMITS.productNameMax),
              category: clampStr(p.category, BLUEPRINT_LIMITS.categoryMax),
              unit: clampStr(p.unit, BLUEPRINT_LIMITS.unitMax),
              costPriceMwk: p.costPriceMwk,
              sellPriceMwk: p.sellPriceMwk,
              stockQty: p.stockQty,
              reorderLevel: p.reorderLevel,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          preset.customers.slice(0, 2).forEach((c, idx) => {
            const cid = makeId(`c${idx}`);
            batch.set(doc(db, 'shops', shopId, 'customers', cid), {
              ownerId: uid,
              fullName: clampStr(c.fullName, BLUEPRINT_LIMITS.customerNameMax),
              phone: clampStr(c.phone, BLUEPRINT_LIMITS.phoneMax),
              location: clampStr(c.location, BLUEPRINT_LIMITS.locationMax),
              creditLimitMwk: c.creditLimitMwk,
              balanceOwedMwk: c.balanceOwedMwk,
              dueDate: clampStr(c.dueDate, BLUEPRINT_LIMITS.dueDateMax),
              status: c.status,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
        }

        setCloudShop(newShop);
        setNeedsCloudSetup(false);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, shopPath);
      }
    },
    [uid],
  );

  // Switch demo preset (Demo Mode)
  const loadDemoPreset = useCallback((businessType: BusinessType) => {
    setDemoState(createDemoSeedData('demo-owner', businessType));
  }, []);

  // Update Shop Profile
  const updateShopProfile = useCallback(
    async (updates: Partial<Omit<Shop, 'id' | 'ownerId'>>) => {
      if (!shop) return;
      if (isCloudMode && uid) {
        const shopPath = `shops/${shop.id}`;
        try {
          const merged = {
            shopName: clampStr(updates.shopName ?? shop.shopName, BLUEPRINT_LIMITS.shopNameMax),
            businessType: updates.businessType ?? shop.businessType,
            city: clampStr(updates.city ?? shop.city, BLUEPRINT_LIMITS.cityMax),
            phone: clampStr(updates.phone ?? shop.phone, BLUEPRINT_LIMITS.phoneMax),
            tpin: clampStr(updates.tpin ?? shop.tpin, BLUEPRINT_LIMITS.tpinMax),
            vatEnabled: updates.vatEnabled ?? shop.vatEnabled,
            airtelMerchantCode: clampStr(updates.airtelMerchantCode ?? shop.airtelMerchantCode, BLUEPRINT_LIMITS.merchantCodeMax),
            mpambaMerchantCode: clampStr(updates.mpambaMerchantCode ?? shop.mpambaMerchantCode, BLUEPRINT_LIMITS.merchantCodeMax),
          };
          await updateDoc(doc(db, 'shops', shop.id), {
            ...merged,
            updatedAt: serverTimestamp(),
          });
          setCloudShop((prev) => (prev ? { ...prev, ...merged } : prev));
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, shopPath);
        }
      } else {
        setDemoState((prev) => ({
          ...prev,
          shop: { ...prev.shop, ...updates },
        }));
      }
    },
    [shop, isCloudMode, uid],
  );

  // Product Operations
  const addProduct = useCallback(
    async (input: Omit<Product, 'id' | 'ownerId'>) => {
      const payload = {
        sku: clampStr(input.sku, BLUEPRINT_LIMITS.skuMax),
        name: clampStr(input.name, BLUEPRINT_LIMITS.productNameMax),
        category: clampStr(input.category, BLUEPRINT_LIMITS.categoryMax),
        unit: clampStr(input.unit, BLUEPRINT_LIMITS.unitMax),
        costPriceMwk: Math.max(0, Math.round(input.costPriceMwk)),
        sellPriceMwk: Math.max(0, Math.round(input.sellPriceMwk)),
        stockQty: Math.max(0, Math.round(input.stockQty)),
        reorderLevel: Math.max(0, Math.round(input.reorderLevel)),
      };

      if (isCloudMode && uid && cloudShopId) {
        const pid = makeId('prod');
        const path = `shops/${cloudShopId}/products/${pid}`;
        try {
          await setDoc(doc(db, 'shops', cloudShopId, 'products', pid), {
            ownerId: uid,
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      } else {
        setDemoState((prev) => ({
          ...prev,
          products: [{ id: makeId('prod'), ownerId: 'demo-owner', ...payload }, ...prev.products],
        }));
      }
    },
    [isCloudMode, uid, cloudShopId],
  );

  const updateProduct = useCallback(
    async (productId: string, input: Omit<Product, 'id' | 'ownerId'>) => {
      const payload = {
        sku: clampStr(input.sku, BLUEPRINT_LIMITS.skuMax),
        name: clampStr(input.name, BLUEPRINT_LIMITS.productNameMax),
        category: clampStr(input.category, BLUEPRINT_LIMITS.categoryMax),
        unit: clampStr(input.unit, BLUEPRINT_LIMITS.unitMax),
        costPriceMwk: Math.max(0, Math.round(input.costPriceMwk)),
        sellPriceMwk: Math.max(0, Math.round(input.sellPriceMwk)),
        stockQty: Math.max(0, Math.round(input.stockQty)),
        reorderLevel: Math.max(0, Math.round(input.reorderLevel)),
      };

      if (isCloudMode && uid && cloudShopId) {
        const path = `shops/${cloudShopId}/products/${productId}`;
        try {
          await updateDoc(doc(db, 'shops', cloudShopId, 'products', productId), {
            ...payload,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        setDemoState((prev) => ({
          ...prev,
          products: prev.products.map((p) => (p.id === productId ? { ...p, ...payload } : p)),
        }));
      }
    },
    [isCloudMode, uid, cloudShopId],
  );

  const restockProduct = useCallback(
    async (productId: string, addQty: number) => {
      const target = products.find((p) => p.id === productId);
      if (!target) return;
      const nextQty = Math.max(0, target.stockQty + Math.round(addQty));

      if (isCloudMode && uid && cloudShopId) {
        const path = `shops/${cloudShopId}/products/${productId}`;
        try {
          await updateDoc(doc(db, 'shops', cloudShopId, 'products', productId), {
            stockQty: nextQty,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        setDemoState((prev) => ({
          ...prev,
          products: prev.products.map((p) => (p.id === productId ? { ...p, stockQty: nextQty } : p)),
        }));
      }
    },
    [products, isCloudMode, uid, cloudShopId],
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (isCloudMode && uid && cloudShopId) {
        const path = `shops/${cloudShopId}/products/${productId}`;
        try {
          await deleteDoc(doc(db, 'shops', cloudShopId, 'products', productId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      } else {
        setDemoState((prev) => ({
          ...prev,
          products: prev.products.filter((p) => p.id !== productId),
        }));
      }
    },
    [isCloudMode, uid, cloudShopId],
  );

  // Customer (Ngongole) Operations
  const addCustomer = useCallback(
    async (input: {
      fullName: string;
      phone: string;
      location: string;
      creditLimitMwk: number;
      balanceOwedMwk?: number;
      dueDate?: string;
    }): Promise<Customer> => {
      const bal = Math.max(0, Math.round(input.balanceOwedMwk ?? 0));
      const status: CustomerStatus = bal > 0 ? 'owing' : 'clear';
      const payload: Omit<Customer, 'id' | 'ownerId'> = {
        fullName: clampStr(input.fullName, BLUEPRINT_LIMITS.customerNameMax),
        phone: clampStr(input.phone, BLUEPRINT_LIMITS.phoneMax),
        location: clampStr(input.location, BLUEPRINT_LIMITS.locationMax),
        creditLimitMwk: Math.max(0, Math.round(input.creditLimitMwk)),
        balanceOwedMwk: bal,
        dueDate: clampStr(input.dueDate ?? '', BLUEPRINT_LIMITS.dueDateMax),
        status,
      };

      const cid = makeId('cust');
      if (isCloudMode && uid && cloudShopId) {
        const path = `shops/${cloudShopId}/customers/${cid}`;
        try {
          await setDoc(doc(db, 'shops', cloudShopId, 'customers', cid), {
            ownerId: uid,
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
        return { id: cid, ownerId: uid, ...payload };
      } else {
        const created: Customer = { id: cid, ownerId: 'demo-owner', ...payload };
        setDemoState((prev) => ({
          ...prev,
          customers: [created, ...prev.customers],
        }));
        return created;
      }
    },
    [isCloudMode, uid, cloudShopId],
  );

  const recordRepayment = useCallback(
    async (input: {
      customerId: string;
      amountMwk: number;
      channel: Exclude<PaymentMethod, 'ngongole_credit'>;
      reference: string;
      note: string;
    }) => {
      const cust = customers.find((c) => c.id === input.customerId);
      if (!cust) return;
      const paid = Math.max(1, Math.min(cust.balanceOwedMwk, Math.round(input.amountMwk)));
      const nextBalance = Math.max(0, cust.balanceOwedMwk - paid);
      const nextStatus: CustomerStatus = nextBalance === 0 ? 'clear' : cust.status === 'overdue' ? 'overdue' : 'owing';
      const nextDueDate = nextBalance === 0 ? '' : cust.dueDate;

      if (isCloudMode && uid && cloudShopId) {
        const entryId = makeId('ce');
        const batch = writeBatch(db);
        batch.update(doc(db, 'shops', cloudShopId, 'customers', cust.id), {
          balanceOwedMwk: nextBalance,
          status: nextStatus,
          dueDate: nextDueDate,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'shops', cloudShopId, 'creditEntries', entryId), {
          ownerId: uid,
          customerId: cust.id,
          customerName: clampStr(cust.fullName, BLUEPRINT_LIMITS.customerNameMax),
          entryType: 'repayment',
          channel: input.channel,
          reference: clampStr(input.reference, BLUEPRINT_LIMITS.paymentRefMax),
          amountMwk: paid,
          note: clampStr(input.note || 'Ngongole repayment', BLUEPRINT_LIMITS.noteMax),
          createdAt: serverTimestamp(),
        });
        try {
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `shops/${cloudShopId}/creditEntries/${entryId}`);
        }
      } else {
        const entry: CreditEntry = {
          id: makeId('ce'),
          ownerId: 'demo-owner',
          customerId: cust.id,
          customerName: cust.fullName,
          entryType: 'repayment',
          channel: input.channel,
          reference: clampStr(input.reference, BLUEPRINT_LIMITS.paymentRefMax),
          amountMwk: paid,
          note: clampStr(input.note || 'Ngongole repayment', BLUEPRINT_LIMITS.noteMax),
          createdAtMs: Date.now(),
        };
        setDemoState((prev) => ({
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === cust.id
              ? { ...c, balanceOwedMwk: nextBalance, status: nextStatus, dueDate: nextDueDate }
              : c,
          ),
          creditEntries: [entry, ...prev.creditEntries],
        }));
      }
    },
    [customers, isCloudMode, uid, cloudShopId],
  );

  // Complete POS Sale
  const completeSale = useCallback(
    async (input: {
      cart: CartItem[];
      paymentMethod: PaymentMethod;
      paymentRef: string;
      discountMwk: number;
      applyVat: boolean;
      customerId?: string;
      dueDate?: string;
    }): Promise<Sale | null> => {
      if (input.cart.length === 0) return null;

      const subtotalMwk = input.cart.reduce(
        (sum, item) => sum + item.product.sellPriceMwk * item.quantity,
        0,
      );
      const costTotalMwk = input.cart.reduce(
        (sum, item) => sum + item.product.costPriceMwk * item.quantity,
        0,
      );
      const discountMwk = Math.max(0, Math.min(subtotalMwk, Math.round(input.discountMwk)));
      const afterDiscount = subtotalMwk - discountMwk;
      const vatMwk = input.applyVat ? Math.round(afterDiscount * 0.165) : 0;
      const totalMwk = afterDiscount + vatMwk;
      const profitMwk = afterDiscount - costTotalMwk;
      const itemCount = input.cart.reduce((sum, item) => sum + item.quantity, 0);

      const summaryRaw = input.cart
        .map((item) => `${item.quantity}x ${item.product.name}`)
        .join(', ');
      const itemsSummary = clampStr(summaryRaw, BLUEPRINT_LIMITS.itemsSummaryMax);
      const receiptNo = `KD-${Math.floor(1000 + Math.random() * 9000)}`;

      const selectedCustomer = input.customerId
        ? customers.find((c) => c.id === input.customerId)
        : undefined;

      const salePayload: Omit<Sale, 'id' | 'createdAtMs'> = {
        ownerId: uid || 'demo-owner',
        receiptNo,
        paymentMethod: input.paymentMethod,
        paymentRef: clampStr(input.paymentRef, BLUEPRINT_LIMITS.paymentRefMax),
        customerId: selectedCustomer ? selectedCustomer.id : '',
        customerName: selectedCustomer ? selectedCustomer.fullName : 'Walk-in Customer',
        subtotalMwk,
        discountMwk,
        vatMwk,
        totalMwk,
        profitMwk,
        itemCount,
        itemsSummary,
        status: 'completed',
      };

      const saleId = makeId('sale');

      if (isCloudMode && uid && cloudShopId) {
        const batch = writeBatch(db);
        batch.set(doc(db, 'shops', cloudShopId, 'sales', saleId), {
          ...salePayload,
          createdAt: serverTimestamp(),
        });

        for (const item of input.cart) {
          const nextStock = Math.max(0, item.product.stockQty - item.quantity);
          batch.update(doc(db, 'shops', cloudShopId, 'products', item.product.id), {
            stockQty: nextStock,
            updatedAt: serverTimestamp(),
          });
        }

        if (input.paymentMethod === 'ngongole_credit' && selectedCustomer) {
          const nextBalance = selectedCustomer.balanceOwedMwk + totalMwk;
          const nextDue = clampStr(
            input.dueDate || selectedCustomer.dueDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
            BLUEPRINT_LIMITS.dueDateMax,
          );
          batch.update(doc(db, 'shops', cloudShopId, 'customers', selectedCustomer.id), {
            balanceOwedMwk: nextBalance,
            status: selectedCustomer.status === 'overdue' ? 'overdue' : 'owing',
            dueDate: nextDue,
            updatedAt: serverTimestamp(),
          });
          const ceId = makeId('ce');
          batch.set(doc(db, 'shops', cloudShopId, 'creditEntries', ceId), {
            ownerId: uid,
            customerId: selectedCustomer.id,
            customerName: clampStr(selectedCustomer.fullName, BLUEPRINT_LIMITS.customerNameMax),
            entryType: 'credit_sale',
            channel: 'ngongole_credit',
            reference: receiptNo,
            amountMwk: totalMwk,
            note: clampStr(itemsSummary, BLUEPRINT_LIMITS.noteMax),
            createdAt: serverTimestamp(),
          });
        }

        try {
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `shops/${cloudShopId}/sales/${saleId}`);
        }
        return { ...salePayload, id: saleId, createdAtMs: Date.now() };
      } else {
        const createdSale: Sale = {
          ...salePayload,
          id: saleId,
          createdAtMs: Date.now(),
        };

        setDemoState((prev) => {
          const qtyMap = new Map(input.cart.map((c) => [c.product.id, c.quantity]));
          const nextProducts = prev.products.map((p) => {
            const sold = qtyMap.get(p.id) ?? 0;
            return sold > 0 ? { ...p, stockQty: Math.max(0, p.stockQty - sold) } : p;
          });

          let nextCustomers = prev.customers;
          let nextCreditEntries = prev.creditEntries;

          if (input.paymentMethod === 'ngongole_credit' && selectedCustomer) {
            const nextDue = clampStr(
              input.dueDate || selectedCustomer.dueDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
              BLUEPRINT_LIMITS.dueDateMax,
            );
            nextCustomers = prev.customers.map((c) =>
              c.id === selectedCustomer.id
                ? {
                    ...c,
                    balanceOwedMwk: c.balanceOwedMwk + totalMwk,
                    status: c.status === 'overdue' ? 'overdue' : 'owing',
                    dueDate: nextDue,
                  }
                : c,
            );
            nextCreditEntries = [
              {
                id: makeId('ce'),
                ownerId: 'demo-owner',
                customerId: selectedCustomer.id,
                customerName: selectedCustomer.fullName,
                entryType: 'credit_sale',
                channel: 'ngongole_credit',
                reference: receiptNo,
                amountMwk: totalMwk,
                note: clampStr(itemsSummary, BLUEPRINT_LIMITS.noteMax),
                createdAtMs: Date.now(),
              },
              ...prev.creditEntries,
            ];
          }

          return {
            ...prev,
            products: nextProducts,
            customers: nextCustomers,
            sales: [createdSale, ...prev.sales],
            creditEntries: nextCreditEntries,
          };
        });

        return createdSale;
      }
    },
    [customers, isCloudMode, uid, cloudShopId],
  );

  // Void Sale
  const voidSale = useCallback(
    async (saleId: string) => {
      if (isCloudMode && uid && cloudShopId) {
        const path = `shops/${cloudShopId}/sales/${saleId}`;
        try {
          await updateDoc(doc(db, 'shops', cloudShopId, 'sales', saleId), {
            status: 'voided',
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        setDemoState((prev) => ({
          ...prev,
          sales: prev.sales.map((s) => (s.id === saleId ? { ...s, status: 'voided' } : s)),
        }));
      }
    },
    [isCloudMode, uid, cloudShopId],
  );

  // Expenses
  const addExpense = useCallback(
    async (input: {
      title: string;
      category: ExpenseCategory;
      channel: Exclude<PaymentMethod, 'ngongole_credit'>;
      amountMwk: number;
    }) => {
      const payload = {
        title: clampStr(input.title, BLUEPRINT_LIMITS.expenseTitleMax),
        category: input.category,
        channel: input.channel,
        amountMwk: Math.max(1, Math.round(input.amountMwk)),
      };
      const expId = makeId('exp');

      if (isCloudMode && uid && cloudShopId) {
        const path = `shops/${cloudShopId}/expenses/${expId}`;
        try {
          await setDoc(doc(db, 'shops', cloudShopId, 'expenses', expId), {
            ownerId: uid,
            ...payload,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      } else {
        setDemoState((prev) => ({
          ...prev,
          expenses: [{ id: expId, ownerId: 'demo-owner', ...payload, createdAtMs: Date.now() }, ...prev.expenses],
        }));
      }
    },
    [isCloudMode, uid, cloudShopId],
  );

  const deleteExpense = useCallback(
    async (expenseId: string) => {
      if (isCloudMode && uid && cloudShopId) {
        const path = `shops/${cloudShopId}/expenses/${expenseId}`;
        try {
          await deleteDoc(doc(db, 'shops', cloudShopId, 'expenses', expenseId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      } else {
        setDemoState((prev) => ({
          ...prev,
          expenses: prev.expenses.filter((e) => e.id !== expenseId),
        }));
      }
    },
    [isCloudMode, uid, cloudShopId],
  );

  // Cashup
  const submitCashup = useCallback(
    async (input: {
      shiftDate: string;
      expectedCashMwk: number;
      countedCashMwk: number;
      mobileMoneyTotalMwk: number;
      bankTotalMwk: number;
      notes: string;
    }) => {
      const payload = {
        shiftDate: clampStr(input.shiftDate, BLUEPRINT_LIMITS.dueDateMax),
        expectedCashMwk: Math.max(0, Math.round(input.expectedCashMwk)),
        countedCashMwk: Math.max(0, Math.round(input.countedCashMwk)),
        varianceMwk: Math.round(input.countedCashMwk - input.expectedCashMwk),
        mobileMoneyTotalMwk: Math.max(0, Math.round(input.mobileMoneyTotalMwk)),
        bankTotalMwk: Math.max(0, Math.round(input.bankTotalMwk)),
        notes: clampStr(input.notes, BLUEPRINT_LIMITS.cashupNotesMax),
      };
      const cid = makeId('cu');

      if (isCloudMode && uid && cloudShopId) {
        const path = `shops/${cloudShopId}/cashups/${cid}`;
        try {
          await setDoc(doc(db, 'shops', cloudShopId, 'cashups', cid), {
            ownerId: uid,
            ...payload,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      } else {
        setDemoState((prev) => ({
          ...prev,
          cashups: [{ id: cid, ownerId: 'demo-owner', ...payload, createdAtMs: Date.now() }, ...prev.cashups],
        }));
      }
    },
    [isCloudMode, uid, cloudShopId],
  );

  return {
    authReady,
    user,
    authBusy,
    authError,
    isCloudMode,
    cloudLoading,
    needsCloudSetup,
    shop,
    products,
    customers,
    sales,
    creditEntries,
    expenses,
    cashups,
    handleSignIn,
    handleSignOut,
    createCloudShop,
    loadDemoPreset,
    updateShopProfile,
    addProduct,
    updateProduct,
    restockProduct,
    deleteProduct,
    addCustomer,
    recordRepayment,
    completeSale,
    voidSale,
    addExpense,
    deleteExpense,
    submitCashup,
  };
}
