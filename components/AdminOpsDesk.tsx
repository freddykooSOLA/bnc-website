'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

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
type QueueItem = { id: string; type: 'list' | 'hide'; slug: string; name: string; note: string };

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

const SHELL: { key: Tab; label: string }[] = [
  { key: 'overview', label: '總覽' },
  { key: 'pending', label: '待批' },
  { key: 'pos', label: '收銀' },
  { key: 'orders', label: '訂單' },
  { key: 'customers', label: '客戶' },
];

export default function AdminOpsDesk() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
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
  const [stockDraft, setStockDraft] = useState<Record<string, string>>({});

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

  const listedProducts = products.filter((row) => row.listed);
  const selected = listedProducts.find((row) => row.slug === slug) || listedProducts[0];
  const filteredCustomers = useMemo(() => {
    const q = crmQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((row) => `${row.name} ${row.phone}`.toLowerCase().includes(q));
  }, [crmQuery, customers]);
  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    if (!q) return sales;
    return sales.filter((row) => `${row.id} ${row.customerName} ${row.phone} ${row.productName}`.toLowerCase().includes(q));
  }, [orderQuery, sales]);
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

  return (
    <div className="min-h-screen bg-[#f0f4f4] pb-24">
      <header className="bg-[#082a2c] px-4 py-3 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <h1 className="font-heading text-lg font-bold text-balance">BNC 後台</h1>
          <div className="flex items-center gap-3">
            <a href="/admin/dashboard" className="text-sm text-white/80 underline">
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
        <nav className="mb-4 flex flex-wrap gap-2" aria-label="後台分頁" role="tablist">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => setTab(item.key)}
              className={`min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e] ${
                tab === item.key ? 'bg-[#f7931e] text-[#082a2c]' : 'border border-[#d9e4e4] bg-white text-[#082a2c]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        {loading ? <p className="text-sm text-[#3e5254]">載入中…</p> : null}
        {error ? <p className="mb-3 text-sm text-[#082a2c]">{error}</p> : null}
        {message ? <p className="mb-3 text-sm font-semibold text-[#082a2c]">{message}</p> : null}

        {tab === 'overview' ? (
          <section className="grid gap-3 sm:grid-cols-2">
            {[
              { key: 'orders' as Tab, label: '今日訂單', value: report.todayCount },
              { key: 'pending' as Tab, label: '待批', value: report.pendingCount },
              { key: 'stock' as Tab, label: '低庫存', value: report.lowStock },
              { key: 'customers' as Tab, label: '客戶', value: report.customerCount },
            ].map((card) => (
              <button
                key={card.label}
                type="button"
                onClick={() => setTab(card.key)}
                className="rounded-lg border border-[#d9e4e4] bg-white p-4 text-left hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
              >
                <p className="text-sm text-[#3e5254]">{card.label}</p>
                <p className="mt-1 font-heading text-2xl font-bold text-[#082a2c]">{card.value}</p>
              </button>
            ))}
            <p className="sm:col-span-2 text-sm">
              <a href="/admin/checkin" className="font-semibold text-[#082a2c] underline">
                活動簽到
              </a>
              {' · '}
              <a href="/admin/competitions" className="font-semibold text-[#082a2c] underline">
                比賽報名
              </a>
            </p>
          </section>
        ) : null}

        {tab === 'pending' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">待批</h2>
            {queue.length === 0 && pending.length === 0 ? (
              <p className="mt-2 text-sm text-[#3e5254]">無待批項目。</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {queue.map((row) => (
                  <li key={row.id} className="rounded-lg border border-[#d9e4e4] p-3 text-sm">
                    <p className="font-semibold text-[#082a2c]">上架　{row.name}</p>
                    <p className="text-[#3e5254]">{row.note}</p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => post({ action: 'decide', id: row.id, approve: true })}
                      >
                        批准
                      </button>
                      <button
                        type="button"
                        className="min-h-11 rounded-lg border border-[#d9e4e4] px-3 hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                        onClick={() => post({ action: 'decide', id: row.id, approve: false })}
                      >
                        拒絕
                      </button>
                    </div>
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
              <a href="/admin/checkin" className="font-semibold text-[#082a2c] underline">
                活動簽到
              </a>
            </p>
          </section>
        ) : null}

        {tab === 'list' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">上架</h2>
            <p className="mt-1 text-sm text-[#3e5254]">改是否顯示。公開頁寫報名後再計。首次上架入待批，人按批准才生效。</p>
            {products.length === 0 ? (
              <p className="mt-2 text-sm text-[#3e5254]">未有上架項目。</p>
            ) : (
              <>
                <p className="mt-3 text-sm font-semibold text-[#082a2c]">封面</p>
                <ul className="mt-2 space-y-3">
                  {products.map((row) => (
                    <li key={row.slug} className="flex gap-3 rounded-lg border border-[#d9e4e4] p-3 text-sm">
                      {row.image ? (
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f0f4f4]">
                          <Image
                            src={row.image}
                            alt={`${row.name}封面`}
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#082a2c]">{row.name}</p>
                        <p className="text-[#3e5254]">報名後再計</p>
                        <p className="text-[#3e5254]">{row.qty == null ? '庫存未設' : `庫存 ${row.qty}`}</p>
                        <p className="text-[#3e5254]">{row.listed ? '已上架' : '未上架'}</p>
                        {row.listed ? (
                          <button
                            type="button"
                            className="mt-2 min-h-11 rounded-lg border border-[#d9e4e4] px-3 hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                            onClick={() => post({ action: 'hide', slug: row.slug })}
                          >
                            隱藏
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-primary mt-2"
                            onClick={() => post({ action: 'askList', slug: row.slug, name: row.name })}
                          >
                            申請上架
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        ) : null}

        {tab === 'stock' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">庫存</h2>
            {products.length === 0 ? (
              <p className="mt-2 text-sm text-[#3e5254]">暫無商品。</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {products.map((row) => (
                  <li key={row.slug} className="rounded-lg border border-[#d9e4e4] p-3 text-sm">
                    <p className="font-medium text-[#082a2c]">{row.name}</p>
                    <p className="text-[#3e5254]">{row.qty == null ? '庫存未設' : row.qty}</p>
                    <label className="mt-2 block">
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
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {tab === 'orders' ? (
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
            {filteredOrders.length === 0 ? (
              <p className="mt-3 text-sm text-[#3e5254]">
                {orderQuery.trim() ? `沒有符合「${orderQuery.trim()}」的訂單。` : '期間內 0 筆。'}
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
                      <p className="mt-2 text-[#3e5254]">
                        {sale.productName}　×{sale.qty}
                        {sale.phone ? `　${sale.phone}` : ''}
                        {sale.note ? `　${sale.note}` : ''}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {tab === 'customers' ? (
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
            {filteredCustomers.length === 0 ? (
              <p className="mt-3 text-sm text-[#3e5254]">
                {crmQuery.trim() ? `沒有符合「${crmQuery.trim()}」的客戶。` : '還沒有客戶。收銀記下後會出現在這裡。'}
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {filteredCustomers.map((row) => (
                  <li key={`${row.name}-${row.phone}-${row.lastAt}`} className="rounded-lg border border-[#d9e4e4] p-3 text-sm">
                    <p className="font-semibold text-[#082a2c]">{row.name}</p>
                    <p className="text-[#3e5254]">{row.phone || '未填電話'} · {row.source}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {tab === 'pos' ? (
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

        {tab === 'dist' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">分銷</h2>
            <p className="mt-1 text-sm text-[#3e5254]">只記名稱與專屬碼。本頁不列佣金。</p>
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
              <p className="mt-3 text-sm text-[#3e5254]">還沒有分銷員。</p>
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
            ) : null}
          </section>
        ) : null}

        {tab === 'report' ? (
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
            <p className="text-sm text-[#3e5254]">報表只計本站收銀筆數。公開頁不寫價錢。</p>
            <button type="button" className="btn-primary" onClick={exportCsv}>
              匯出 CSV
            </button>
          </section>
        ) : null}

        {tab === 'ai' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">AI 管理</h2>
            <p className="mt-1 text-sm text-[#3e5254]">只列缺圖、缺欄、低庫存。不會自己上架。</p>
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
      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-[#d9e4e4] bg-white pb-[env(safe-area-inset-bottom)]"
        aria-label="後台底欄"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-5">
          {SHELL.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`min-h-14 text-xs font-semibold hover:bg-[#f0f4f4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#f7931e] ${
                tab === item.key ? 'bg-[#f7931e] text-[#082a2c]' : 'text-[#3e5254]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
