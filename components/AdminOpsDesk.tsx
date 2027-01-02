'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import ShellNav from '@/components/ShellNav';

type Tab =
  | 'overview'
  | 'pending'
  | 'list'
  | 'stock'
  | 'orders'
  | 'customers'
  | 'pos'
  | 'dist'
  | 'report'
  | 'ai';

type Jump = '' | 'today' | 'pending' | 'low' | 'follow';

type Product = {
  slug: string;
  name: string;
  qty: number | null;
  listed: boolean;
  hasPhoto: boolean;
  image: string | null;
  category: string;
};
type Sale = {
  id: string;
  createdAt: string;
  productName: string;
  qty: number;
  customerName: string;
  phone: string;
  note: string;
};
type Customer = { name: string; phone: string; source: string; lastAt: string };
type Dist = { name: string; code: string };
type SignupPending = { ref: string; name: string; eventTitle: string; checkedInAt: string | null };
type QueueItem = {
  id: string;
  type: 'list' | 'hide' | 'price' | 'refund';
  slug: string;
  name: string;
  note: string;
  orderId?: string;
};

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview', label: '總覽' },
  { key: 'pending', label: '待批' },
  { key: 'list', label: '上架' },
  { key: 'stock', label: '庫存' },
  { key: 'orders', label: '訂單' },
  { key: 'customers', label: '客戶' },
  { key: 'pos', label: '收銀' },
  { key: 'dist', label: '分銷' },
  { key: 'report', label: '報表' },
  { key: 'ai', label: 'AI 管理' },
];

function isToday(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  const n = new Date();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
}

function pendingLabel(type: QueueItem['type']) {
  if (type === 'price') return '改價';
  if (type === 'refund') return '退款';
  if (type === 'hide') return '隱藏';
  return '上架';
}

function Cover({ src, name }: { src: string; name: string }) {
  return (
    <div className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-lg border border-[#d9e4e4] bg-white">
      <Image src={src} alt={`${name}封面`} fill className="object-contain object-center" sizes="88px" />
    </div>
  );
}

export default function AdminOpsDesk() {
  const router = useRouter();
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [tab, setTab] = useState<Tab>('overview');
  const [jump, setJump] = useState<Jump>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<SignupPending[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [distributors, setDistributors] = useState<Dist[]>([]);
  const [codes, setCodes] = useState<string[]>([]);
  const [report, setReport] = useState({
    todayCount: 0,
    totalCount: 0,
    customerCount: 0,
    pendingCount: 0,
    lowStock: 0,
  });
  const [slug, setSlug] = useState('');
  const [qty, setQty] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [orderQuery, setOrderQuery] = useState('');
  const [crmQuery, setCrmQuery] = useState('');
  const [distName, setDistName] = useState('');
  const [distCode, setDistCode] = useState('');
  const [openOrder, setOpenOrder] = useState('');
  const [openCustomer, setOpenCustomer] = useState('');
  const [openStock, setOpenStock] = useState('');
  const [openPending, setOpenPending] = useState('');
  const [stockDraft, setStockDraft] = useState<Record<string, string>>({});

  function goTab(next: Tab, nextJump: Jump = '') {
    setTab(next);
    setJump(nextJump);
    setOpenOrder('');
    setOpenCustomer('');
    setOpenStock('');
    setOpenPending('');
  }

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/ops-desk');
      if (res.status === 401) {
        window.location.href = '/admin';
        return;
      }
      if (!res.ok) throw new Error('load');
      const data = await res.json();
      setPending(data.pending || []);
      setQueue(data.queue || []);
      setProducts(data.products || []);
      setSales(data.sales || []);
      setCustomers(data.customers || []);
      setDistributors(data.distributors || []);
      setCodes(data.referralCodes || []);
      setReport(data.report || report);
      if (!slug && data.products?.[0]?.slug) setSlug(data.products[0].slug);
    } catch {
      setError('載入失敗，請重試。');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    tabRefs.current[tab]?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }, [tab]);

  const listedProducts = products.filter((row) => row.listed);
  const selected = listedProducts.find((row) => row.slug === slug) || listedProducts[0];
  const filteredCustomers = useMemo(() => {
    const q = crmQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((row) => `${row.name} ${row.phone}`.toLowerCase().includes(q));
  }, [crmQuery, customers]);
  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return sales.filter((row) => {
      if (jump === 'today' && !isToday(row.createdAt)) return false;
      if (!q) return true;
      return `${row.id} ${row.customerName} ${row.phone} ${row.productName}`.toLowerCase().includes(q);
    });
  }, [orderQuery, sales, jump]);
  const stockRows = useMemo(() => {
    const rows = [...products];
    if (jump !== 'low') return rows;
    return rows.sort((a, b) => {
      const rank = (row: Product) => {
        if (row.qty != null && row.qty <= 3) return 0;
        if (row.qty == null) return 1;
        return 2;
      };
      return rank(a) - rank(b);
    });
  }, [products, jump]);
  const aiRows = useMemo(() => {
    const rows: string[] = [];
    products.forEach((row) => {
      if (!row.hasPhoto) rows.push(`${row.name}　缺圖`);
      if (row.qty == null) rows.push(`${row.name}　庫存未設`);
      if (row.qty != null && row.qty <= 3) rows.push(`${row.name}　低庫存　${row.qty}`);
    });
    return rows;
  }, [products]);

  async function post(body: Record<string, unknown>) {
    setMessage('');
    setError('');
    const res = await fetch('/api/admin/ops-desk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data.error === 'stock') setError('庫存不足');
      else setError('未能完成，請檢查欄位後再試。');
      return false;
    }
    await load();
    return true;
  }

  async function recordSale(event: React.FormEvent) {
    event.preventDefault();
    if (!selected || !customerName.trim()) {
      setError('請選商品並填客戶姓名。');
      return;
    }
    const ok = await post({
      action: 'pos',
      productSlug: selected.slug,
      productName: selected.name,
      qty,
      customerName,
      phone,
      note,
    });
    if (ok) {
      setMessage('已記下');
      setCustomerName('');
      setPhone('');
      setNote('');
      setQty(1);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin');
    router.refresh();
  }

  async function exportCsv() {
    const res = await fetch('/api/admin/ops-desk?csv=1');
    if (!res.ok) {
      setError('未能匯出。');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bnc-orders.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function lastSaleFor(row: Customer) {
    return sales.find((sale) => sale.customerName === row.name && (sale.phone || '') === (row.phone || '')) ||
      sales.find((sale) => sale.customerName === row.name);
  }

  const tabBtn =
    'min-h-11 shrink-0 whitespace-nowrap rounded-lg px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]';

  return (
    <div className="min-h-screen bg-[#f0f4f4] pb-24">
      <header className="bg-[#082a2c] px-4 py-3 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <h1 className="font-heading text-lg font-bold text-balance">BNC 後台</h1>
          <div className="flex items-center gap-3">
            <a href="/admin/dashboard" className="text-sm text-white/80 underline hover:text-white">
              站點設置
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-11 rounded-lg bg-white/10 px-3 text-sm hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
            >
              登出
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-4">
        <nav
          className="mb-4 flex flex-wrap gap-2 overflow-visible xl:flex-nowrap"
          aria-label="後台分頁"
          role="tablist"
        >
          {TABS.map((item) => (
            <button
              key={item.key}
              ref={(el) => {
                tabRefs.current[item.key] = el;
              }}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => goTab(item.key)}
              className={`${tabBtn} ${
                tab === item.key
                  ? 'bg-[#082a2c] text-white shadow-[inset_0_-3px_0_#f7931e] hover:shadow-[inset_0_-3px_0_#f7931e,inset_0_0_0_2px_#f7931e]'
                  : 'border border-[#d9e4e4] bg-white text-[#082a2c] hover:border-[#f7931e]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        {loading ? <p className="text-sm text-[#3e5254]">載入中…</p> : null}
        {error ? <p className="mb-3 text-sm text-[#082a2c]">{error}</p> : null}
        {message ? <p className="mb-3 text-sm font-semibold text-[#082a2c]">{message}</p> : null}

        {!loading && tab === 'overview' ? (
          <section>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { jump: 'today' as Jump, tab: 'orders' as Tab, label: '今日單', value: report.todayCount },
                { jump: 'pending' as Jump, tab: 'pending' as Tab, label: '待批', value: report.pendingCount },
                { jump: 'low' as Jump, tab: 'stock' as Tab, label: '低庫存', value: report.lowStock },
                { jump: 'follow' as Jump, tab: 'customers' as Tab, label: '未跟進', value: report.customerCount },
              ].map((card) => (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => goTab(card.tab, card.jump)}
                  className="min-h-[88px] rounded-lg border border-[#d9e4e4] bg-white p-4 text-left hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                >
                  <p className="text-sm text-[#3e5254]">{card.label}</p>
                  <p className="mt-1 font-heading text-2xl font-bold text-[#082a2c]">{card.value}</p>
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm font-semibold text-[#082a2c]">收款：測試</p>
            <p className="mt-3 text-sm">
              <a href="/admin/checkin" className="font-semibold text-[#082a2c] underline hover:text-[#e07d0a]">
                活動簽到
              </a>
              {' · '}
              <a href="/admin/competitions" className="font-semibold text-[#082a2c] underline hover:text-[#e07d0a]">
                比賽報名
              </a>
            </p>
          </section>
        ) : null}

        {!loading && tab === 'pending' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">待批</h2>
            {queue.length === 0 && pending.length === 0 ? (
              <p className="mt-2 text-sm text-[#3e5254]">無待批項目。上架、改價或退款申請會出現在這裏。</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {queue.map((row) => (
                  <li key={row.id} className="rounded-lg border border-[#d9e4e4] p-3 text-sm">
                    <button
                      type="button"
                      className="w-full text-left font-semibold text-[#082a2c] underline hover:text-[#e07d0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                      onClick={() => setOpenPending((id) => (id === row.id ? '' : row.id))}
                    >
                      {pendingLabel(row.type)}　{row.name}
                    </button>
                    {openPending === row.id ? (
                      <div className="mt-2">
                        <p className="text-[#3e5254]">{pendingLabel(row.type)}</p>
                        <p className="text-[#3e5254]">{row.name}</p>
                        <p className="text-[#3e5254]">{row.note}</p>
                        {row.type === 'price' ? (
                          <p className="text-[#3e5254]">公開頁仍寫報名後再計。</p>
                        ) : null}
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            className="btn-primary"
                            onClick={async () => {
                              const ok = await post({ action: 'decide', id: row.id, approve: true });
                              if (ok) setMessage('已批准。');
                            }}
                          >
                            批准
                          </button>
                          <button
                            type="button"
                            className="min-h-11 rounded-lg border border-[#d9e4e4] px-3 hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                            onClick={async () => {
                              const ok = await post({ action: 'decide', id: row.id, approve: false });
                              if (ok) setMessage('已拒絕。');
                            }}
                          >
                            拒絕
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </li>
                ))}
                {pending.map((row) => (
                  <li key={row.ref} className="rounded-lg border border-[#d9e4e4] p-3 text-sm">
                    <p className="font-semibold text-[#082a2c]">{row.name}</p>
                    <p className="text-[#3e5254]">{row.eventTitle}</p>
                    <p className="text-[#3e5254]">{row.ref} · 未簽到</p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-sm">
              <a href="/admin/checkin" className="font-semibold text-[#082a2c] underline hover:text-[#e07d0a]">
                活動簽到
              </a>
            </p>
          </section>
        ) : null}

        {!loading && tab === 'list' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">上架</h2>
            <p className="mt-1 text-sm text-[#3e5254]">改是否顯示。公開頁寫報名後再計。首次上架與改價入待批，等人在待批頁處理才生效。</p>
            {products.length === 0 ? (
              <p className="mt-2 text-sm text-[#3e5254]">未有上架項目。</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {products.map((row) => (
                  <li key={row.slug} className="flex gap-3 rounded-lg border border-[#d9e4e4] p-3 text-sm">
                    {row.image ? <Cover src={row.image} name={row.name} /> : null}
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-semibold text-[#082a2c]">{row.name}</p>
                      <p className="text-[#3e5254]">報名後再計</p>
                      <p className="text-[#3e5254]">{row.qty == null ? '庫存未設' : `庫存 ${row.qty}`}</p>
                      <p className="text-[#3e5254]">{row.listed ? '已上架' : '未上架'}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {row.listed ? (
                          <button
                            type="button"
                            className="min-h-11 rounded-lg border border-[#d9e4e4] px-3 hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                            onClick={() => post({ action: 'hide', slug: row.slug })}
                          >
                            隱藏
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-primary"
                            onClick={() => post({ action: 'askList', slug: row.slug, name: row.name })}
                          >
                            申請上架
                          </button>
                        )}
                        <button
                          type="button"
                          className="min-h-11 rounded-lg border border-[#d9e4e4] px-3 hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                          onClick={() => post({ action: 'askPrice', slug: row.slug, name: row.name })}
                        >
                          申請改價
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {!loading && tab === 'stock' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">庫存</h2>
            {stockRows.length === 0 ? (
              <p className="mt-2 text-sm text-[#3e5254]">暫無商品。</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {stockRows.map((row) => (
                  <li key={row.slug} className="flex gap-3 rounded-lg border border-[#d9e4e4] p-3 text-sm">
                    {row.image ? <Cover src={row.image} name={row.name} /> : null}
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        className="break-words text-left font-medium text-[#082a2c] underline hover:text-[#e07d0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                        onClick={() => setOpenStock((id) => (id === row.slug ? '' : row.slug))}
                      >
                        {row.name}
                      </button>
                      <p className="text-[#3e5254]">{row.qty == null ? '庫存未設' : row.qty}</p>
                      {openStock === row.slug ? (
                        <div className="mt-2">
                          <label className="block">
                            <span className="font-medium text-[#082a2c]">設定庫存</span>
                            <input
                              className="input-field mt-1 w-28"
                              type="number"
                              min={0}
                              step={1}
                              inputMode="numeric"
                              value={stockDraft[row.slug] ?? (row.qty == null ? '' : String(row.qty))}
                              onChange={(e) => setStockDraft((prev) => ({ ...prev, [row.slug]: e.target.value }))}
                            />
                          </label>
                          <button
                            type="button"
                            className="mt-2 min-h-11 rounded-lg border border-[#d9e4e4] px-3 hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                            onClick={() => {
                              const raw = stockDraft[row.slug] ?? (row.qty == null ? '' : String(row.qty));
                              post({ action: 'stock', slug: row.slug, qty: raw === '' ? null : Number(raw) });
                            }}
                          >
                            儲存
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {!loading && tab === 'orders' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">訂單</h2>
            <label className="mt-3 block text-sm">
              <span className="font-medium text-[#082a2c]">搜尋</span>
              <input
                className="input-field mt-1"
                value={orderQuery}
                onChange={(e) => setOrderQuery(e.target.value)}
                autoComplete="off"
              />
            </label>
            {orderQuery.trim() ? (
              <button
                type="button"
                className="mt-2 min-h-11 rounded-lg border border-[#d9e4e4] px-3 text-sm hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                onClick={() => setOrderQuery('')}
              >
                清除
              </button>
            ) : null}
            {filteredOrders.length === 0 ? (
              <p className="mt-3 text-sm text-[#3e5254]">
                {orderQuery.trim() ? `「${orderQuery.trim()}」無符合項目` : '還沒有訂單'}
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {filteredOrders.map((sale) => (
                  <li key={sale.id} className="rounded-lg border border-[#d9e4e4] p-3 text-sm">
                    <button
                      type="button"
                      className="font-semibold text-[#082a2c] underline hover:text-[#e07d0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                      onClick={() => setOpenOrder((id) => (id === sale.id ? '' : sale.id))}
                    >
                      {sale.id}　{sale.customerName}
                    </button>
                    {openOrder === sale.id ? (
                      <div className="mt-2 text-[#3e5254]">
                        <p>
                          {sale.productName}　×{sale.qty}　報名後再計
                        </p>
                        {sale.phone ? <p>{sale.phone}</p> : null}
                        {sale.note ? <p className="break-words">{sale.note}</p> : null}
                        <button
                          type="button"
                          className="mt-2 min-h-11 rounded-lg border border-[#d9e4e4] px-3 hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                          onClick={() => post({ action: 'askRefund', orderId: sale.id, name: sale.customerName })}
                        >
                          申請退款
                        </button>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {!loading && tab === 'customers' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">客戶</h2>
            <label className="mt-3 block text-sm">
              <span className="font-medium text-[#082a2c]">搜尋</span>
              <input
                className="input-field mt-1"
                placeholder="搜尋姓名或電話"
                value={crmQuery}
                onChange={(e) => setCrmQuery(e.target.value)}
              />
            </label>
            {crmQuery.trim() ? (
              <button
                type="button"
                className="mt-2 min-h-11 rounded-lg border border-[#d9e4e4] px-3 text-sm hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                onClick={() => setCrmQuery('')}
              >
                清除
              </button>
            ) : null}
            {filteredCustomers.length === 0 ? (
              <p className="mt-3 text-sm text-[#3e5254]">
                {crmQuery.trim() ? `「${crmQuery.trim()}」無符合項目` : '還沒有客戶'}
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {filteredCustomers.map((row) => {
                  const key = `${row.name}|${row.phone}|${row.lastAt}`;
                  const last = lastSaleFor(row);
                  return (
                    <li key={key} className="rounded-lg border border-[#d9e4e4] p-3 text-sm">
                      <button
                        type="button"
                        className="font-semibold text-[#082a2c] underline hover:text-[#e07d0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                        onClick={() => setOpenCustomer((id) => (id === key ? '' : key))}
                      >
                        {row.name}
                      </button>
                      <p className="text-[#3e5254]">{row.phone || '未填電話'} · {row.source}</p>
                      {openCustomer === key ? (
                        <p className="mt-2 text-[#3e5254]">
                          {last
                            ? `${last.id}　${last.productName}　×${last.qty}　報名後再計`
                            : '還沒有訂單'}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : null}

        {!loading && tab === 'pos' ? (
          <form onSubmit={recordSale} className="space-y-3 rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">現場收銀</h2>
            {listedProducts.length === 0 ? (
              <p className="text-sm text-[#3e5254]">暫無上架商品。</p>
            ) : (
              <>
                <label className="block text-sm">
                  <span className="font-medium text-[#082a2c]">商品</span>
                  <select
                    className="input-field mt-1"
                    value={selected?.slug || ''}
                    onChange={(e) => setSlug(e.target.value)}
                  >
                    {listedProducts.map((row) => (
                      <option key={row.slug} value={row.slug}>
                        {row.name}
                        {row.qty == null ? ' · 庫存未設' : ` · 庫存 ${row.qty}`}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="font-medium text-[#082a2c]">數量</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    className="input-field mt-1 w-28"
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value))}
                  />
                </label>
                <label className="block text-sm">
                  <span className="font-medium text-[#082a2c]">客戶姓名</span>
                  <input className="input-field mt-1" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                </label>
                <label className="block text-sm">
                  <span className="font-medium text-[#082a2c]">電話（可選）</span>
                  <input className="input-field mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </label>
                <label className="block text-sm">
                  <span className="font-medium text-[#082a2c]">備註（可選）</span>
                  <input className="input-field mt-1" value={note} onChange={(e) => setNote(e.target.value)} />
                </label>
                <button type="submit" className="btn-primary">
                  記下這筆
                </button>
              </>
            )}
            {sales.length ? (
              <ul className="mt-4 space-y-2">
                {sales.slice(0, 8).map((sale) => (
                  <li key={sale.id} className="text-sm text-[#3e5254]">
                    {sale.customerName} · {sale.productName} × {sale.qty}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#3e5254]">尚未記下收銀。</p>
            )}
          </form>
        ) : null}

        {!loading && tab === 'dist' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">分銷</h2>
            <p className="mt-1 text-sm text-[#3e5254]">只記名稱與專屬碼。先到推薦頁產生推薦碼。</p>
            <form
              className="mt-3 space-y-2"
              onSubmit={async (event) => {
                event.preventDefault();
                const ok = await post({ action: 'distributor', name: distName, code: distCode });
                if (ok) {
                  setDistName('');
                  setDistCode('');
                  setMessage('已記下');
                }
              }}
            >
              <input className="input-field" placeholder="名稱" value={distName} onChange={(e) => setDistName(e.target.value)} />
              <input className="input-field" placeholder="專屬碼" value={distCode} onChange={(e) => setDistCode(e.target.value)} />
              <button type="submit" className="btn-primary">
                新增分銷
              </button>
            </form>
            {distributors.length === 0 ? (
              <p className="mt-3 text-sm text-[#3e5254]">還沒有分銷員。先到推薦頁產生推薦碼。</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {distributors.map((row) => (
                  <li key={row.code} className="text-sm text-[#082a2c]">
                    {row.name} · {row.code}
                  </li>
                ))}
              </ul>
            )}
            {codes.length ? (
              <p className="mt-3 text-sm text-[#3e5254]">推薦碼：{codes.join('、')}</p>
            ) : (
              <p className="mt-3 text-sm text-[#3e5254]">先到推薦頁產生推薦碼。</p>
            )}
          </section>
        ) : null}

        {!loading && tab === 'report' ? (
          <section className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['今日收銀', report.todayCount],
                ['全部收銀', report.totalCount],
                ['客戶', report.customerCount],
                ['待批', report.pendingCount],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-lg border border-[#d9e4e4] bg-white p-4">
                  <p className="text-sm text-[#3e5254]">{label}</p>
                  <p className="mt-1 font-heading text-2xl font-bold text-[#082a2c]">{value}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-[#3e5254]">報表只計本站收銀筆數。公開頁不寫價錢。無單時見 0。</p>
            <button type="button" className="btn-primary" onClick={exportCsv}>
              匯出 CSV
            </button>
          </section>
        ) : null}

        {!loading && tab === 'ai' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">AI 管理</h2>
            <p className="mt-1 text-sm text-[#3e5254]">只列缺圖、缺欄、低庫存。不會自己處理待批。</p>
            {aiRows.length === 0 ? (
              <p className="mt-3 text-sm text-[#3e5254]">沒有缺項。</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {aiRows.map((text) => (
                  <li key={text} className="rounded-lg border border-[#d9e4e4] p-3 text-sm text-[#082a2c]">
                    {text}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}
      </div>
      <ShellNav lang="zh-hk" />
    </div>
  );
}
