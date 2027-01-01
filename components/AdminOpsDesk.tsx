'use client';

import { useEffect, useMemo, useState } from 'react';

type Tab = 'todo' | 'pos' | 'crm' | 'stock' | 'report' | 'dist' | 'ref';

type Product = { slug: string; name: string; qty: number | null };
type Sale = {
  id: string;
  createdAt: string;
  productName: string;
  qty: number;
  customerName: string;
};
type Customer = { name: string; phone: string; source: string; lastAt: string };
type Dist = { name: string; code: string };
type Pending = { ref: string; name: string; eventTitle: string; checkedInAt: string | null };

const TABS: { key: Tab; label: string }[] = [
  { key: 'todo', label: '待辦' },
  { key: 'pos', label: '收銀' },
  { key: 'crm', label: '客戶' },
  { key: 'stock', label: '庫存' },
  { key: 'report', label: '報表' },
  { key: 'dist', label: '分銷' },
  { key: 'ref', label: '推薦' },
];

export default function AdminOpsDesk() {
  const [tab, setTab] = useState<Tab>('todo');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<Pending[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [distributors, setDistributors] = useState<Dist[]>([]);
  const [codes, setCodes] = useState<string[]>([]);
  const [report, setReport] = useState({ todayCount: 0, totalCount: 0, customerCount: 0, pendingCount: 0 });
  const [slug, setSlug] = useState('');
  const [qty, setQty] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [crmQuery, setCrmQuery] = useState('');
  const [distName, setDistName] = useState('');
  const [distCode, setDistCode] = useState('');
  const [newCode, setNewCode] = useState('');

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

  const selected = products.find((row) => row.slug === slug);
  const filteredCustomers = useMemo(() => {
    const q = crmQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((row) => `${row.name} ${row.phone}`.toLowerCase().includes(q));
  }, [crmQuery, customers]);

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

  return (
    <div className="min-h-screen bg-[#f0f4f4]">
      <header className="bg-[#082a2c] px-4 py-3 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <h1 className="font-heading text-lg font-bold">商城後台</h1>
          <a href="/admin/dashboard" className="text-sm text-white/80 underline">
            返回站點
          </a>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-4">
        <nav className="mb-4 flex gap-2 overflow-x-auto pb-1" aria-label="商城後台分頁">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold ${
                tab === item.key ? 'bg-[#f7931e] text-[#082a2c]' : 'bg-white text-[#082a2c] border border-[#d9e4e4]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        {loading ? <p className="text-sm text-[#3e5254]">載入中…</p> : null}
        {error ? <p className="mb-3 text-sm text-[#082a2c]">{error}</p> : null}
        {message ? <p className="mb-3 text-sm font-semibold text-[#082a2c]">{message}</p> : null}

        {tab === 'todo' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">未完成報名</h2>
            {pending.length === 0 ? (
              <p className="mt-2 text-sm text-[#3e5254]">暫時沒有未簽到報名。可到活動簽到或比賽報名查看。</p>
            ) : (
              <ul className="mt-3 space-y-2">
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
              {' · '}
              <a href="/admin/competitions" className="font-semibold text-[#082a2c] underline">
                比賽報名
              </a>
            </p>
          </section>
        ) : null}

        {tab === 'pos' ? (
          <form onSubmit={recordSale} className="space-y-3 rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">現場收銀</h2>
            {products.length === 0 ? (
              <p className="text-sm text-[#3e5254]">暫無上架商品。</p>
            ) : (
              <>
                <label className="block text-sm">
                  <span className="font-medium text-[#082a2c]">商品</span>
                  <select className="input-field mt-1" value={slug} onChange={(e) => setSlug(e.target.value)}>
                    {products.map((row) => (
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

        {tab === 'crm' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">客戶</h2>
            <input
              className="input-field mt-3"
              placeholder="搜尋姓名或電話"
              value={crmQuery}
              onChange={(e) => setCrmQuery(e.target.value)}
            />
            {filteredCustomers.length === 0 ? (
              <p className="mt-3 text-sm text-[#3e5254]">還沒有客戶。收銀記下後會出現在這裡。</p>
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

        {tab === 'stock' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">庫存</h2>
            {products.length === 0 ? (
              <p className="mt-2 text-sm text-[#3e5254]">暫無上架商品。</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {products.map((row) => (
                  <li key={row.slug} className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="min-w-0 flex-1 font-medium text-[#082a2c]">{row.name}</span>
                    <span className="text-[#3e5254]">{row.qty == null ? '庫存未設' : row.qty}</span>
                    <button
                      type="button"
                      className="min-h-11 rounded-lg border border-[#d9e4e4] px-3"
                      onClick={() => post({ action: 'stock', slug: row.slug, qty: (row.qty ?? 0) + 1 })}
                    >
                      加 1
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {tab === 'report' ? (
          <section className="grid gap-3 sm:grid-cols-2">
            {[
              ['今日收銀', report.todayCount],
              ['全部收銀', report.totalCount],
              ['客戶', report.customerCount],
              ['未簽到', report.pendingCount],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-lg border border-[#d9e4e4] bg-white p-4">
                <p className="text-sm text-[#3e5254]">{label}</p>
                <p className="mt-1 font-heading text-2xl font-bold text-[#082a2c]">{value}</p>
              </div>
            ))}
          </section>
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
          </section>
        ) : null}

        {tab === 'ref' ? (
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">推薦碼</h2>
            <form
              className="mt-3 flex flex-wrap gap-2"
              onSubmit={async (event) => {
                event.preventDefault();
                const ok = await post({ action: 'referral', code: newCode });
                if (ok) {
                  setNewCode('');
                  setMessage('已記下');
                }
              }}
            >
              <input className="input-field flex-1" placeholder="新推薦碼" value={newCode} onChange={(e) => setNewCode(e.target.value)} />
              <button type="submit" className="btn-primary">
                新增
              </button>
            </form>
            <ul className="mt-3 space-y-1 text-sm text-[#082a2c]">
              {codes.map((code) => (
                <li key={code}>{code}</li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
