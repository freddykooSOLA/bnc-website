import fs from 'fs';
import path from 'path';

const FILE_PATH = path.join(process.cwd(), 'data', 'runtime', 'ops-desk.json');

export interface PosSale {
  id: string;
  createdAt: string;
  productSlug: string;
  productName: string;
  qty: number;
  customerName: string;
  phone: string;
  note: string;
}

export interface CrmCustomer {
  name: string;
  phone: string;
  source: string;
  lastAt: string;
}

export interface StockRow {
  slug: string;
  qty: number | null;
}

export interface Distributor {
  name: string;
  code: string;
}

export interface ListedRow {
  slug: string;
  on: boolean;
}

export interface PendingItem {
  id: string;
  type: 'list' | 'hide' | 'price' | 'refund';
  slug: string;
  name: string;
  note: string;
  status: 'open' | 'approved' | 'rejected';
  createdAt: string;
  orderId?: string;
}

export interface OpsDesk {
  sales: PosSale[];
  customers: CrmCustomer[];
  stock: StockRow[];
  distributors: Distributor[];
  referralCodes: string[];
  listed: ListedRow[];
  pending: PendingItem[];
}

function emptyDesk(): OpsDesk {
  return {
    sales: [],
    customers: [],
    stock: [],
    distributors: [],
    referralCodes: ['BNC-TEAM'],
    listed: [],
    pending: [],
  };
}

function normalize(raw: unknown): OpsDesk {
  const data = raw && typeof raw === 'object' ? (raw as Partial<OpsDesk>) : {};
  return {
    sales: Array.isArray(data.sales) ? data.sales : [],
    customers: Array.isArray(data.customers) ? data.customers : [],
    stock: Array.isArray(data.stock) ? data.stock : [],
    distributors: Array.isArray(data.distributors) ? data.distributors : [],
    referralCodes: Array.isArray(data.referralCodes) && data.referralCodes.length
      ? data.referralCodes
      : ['BNC-TEAM'],
    listed: Array.isArray(data.listed) ? data.listed : [],
    pending: Array.isArray(data.pending) ? data.pending : [],
  };
}

export function readOpsDesk(): OpsDesk {
  if (!fs.existsSync(FILE_PATH)) return emptyDesk();
  try {
    return normalize(JSON.parse(fs.readFileSync(FILE_PATH, 'utf-8')));
  } catch {
    return emptyDesk();
  }
}

function writeOpsDesk(desk: OpsDesk) {
  fs.mkdirSync(path.dirname(FILE_PATH), { recursive: true });
  fs.writeFileSync(FILE_PATH, JSON.stringify(desk, null, 2), 'utf-8');
}

function upsertCustomer(desk: OpsDesk, name: string, phone: string, source: string) {
  const now = new Date().toISOString();
  const tail = phone.replace(/\D/g, '').slice(-8);
  const existing = desk.customers.find((row) => {
    if (tail.length >= 6 && row.phone.replace(/\D/g, '').slice(-8) === tail) return true;
    return row.name === name && !row.phone && !phone;
  });
  if (existing) {
    existing.name = name || existing.name;
    existing.phone = phone || existing.phone;
    existing.source = source;
    existing.lastAt = now;
    return;
  }
  desk.customers.unshift({ name, phone, source, lastAt: now });
}

export function recordPosSale(input: {
  productSlug: string;
  productName: string;
  qty: number;
  customerName: string;
  phone: string;
  note: string;
}): { ok: true; sale: PosSale } | { ok: false; error: 'missing' | 'stock' } {
  const customerName = input.customerName.trim();
  if (!input.productSlug || !customerName || input.qty < 1) {
    return { ok: false, error: 'missing' };
  }
  const desk = readOpsDesk();
  const stock = desk.stock.find((row) => row.slug === input.productSlug);
  if (stock && stock.qty != null) {
    if (stock.qty < input.qty) return { ok: false, error: 'stock' };
    stock.qty -= input.qty;
  }
  const sale: PosSale = {
    id: `POS-${Date.now()}`,
    createdAt: new Date().toISOString(),
    productSlug: input.productSlug,
    productName: input.productName,
    qty: input.qty,
    customerName,
    phone: input.phone.trim(),
    note: input.note.trim(),
  };
  desk.sales.unshift(sale);
  upsertCustomer(desk, customerName, sale.phone, '收銀');
  writeOpsDesk(desk);
  return { ok: true, sale };
}

export function setStock(slug: string, qty: number | null) {
  const desk = readOpsDesk();
  const row = desk.stock.find((item) => item.slug === slug);
  if (row) row.qty = qty;
  else desk.stock.push({ slug, qty });
  writeOpsDesk(desk);
  return desk.stock;
}

export function addDistributor(name: string, code: string) {
  const desk = readOpsDesk();
  const cleanName = name.trim();
  const cleanCode = code.trim().toUpperCase();
  if (cleanName.length < 2 || cleanCode.length < 3) return { ok: false as const, error: 'missing' };
  if (desk.distributors.some((row) => row.code === cleanCode)) {
    return { ok: false as const, error: 'dup' };
  }
  desk.distributors.unshift({ name: cleanName, code: cleanCode });
  if (!desk.referralCodes.includes(cleanCode)) desk.referralCodes.push(cleanCode);
  writeOpsDesk(desk);
  return { ok: true as const, distributors: desk.distributors };
}

export function addReferralCode(code: string) {
  const desk = readOpsDesk();
  const clean = code.trim().toUpperCase();
  if (clean.length < 3) return { ok: false as const, error: 'missing' };
  if (!desk.referralCodes.includes(clean)) desk.referralCodes.push(clean);
  writeOpsDesk(desk);
  return { ok: true as const, referralCodes: desk.referralCodes };
}

export function listedOverride(slug: string): boolean | null {
  const row = readOpsDesk().listed.find((item) => item.slug === slug);
  return row ? row.on : null;
}

export function isListed(slug: string, catalogListed: boolean) {
  const override = listedOverride(slug);
  return override == null ? catalogListed : override;
}

function setListedFlag(desk: OpsDesk, slug: string, on: boolean) {
  const row = desk.listed.find((item) => item.slug === slug);
  if (row) row.on = on;
  else desk.listed.push({ slug, on });
}

export function hideListed(slug: string) {
  const desk = readOpsDesk();
  setListedFlag(desk, slug, false);
  writeOpsDesk(desk);
  return desk.listed;
}

export function requestList(slug: string, name: string) {
  const desk = readOpsDesk();
  if (desk.pending.some((row) => row.status === 'open' && row.slug === slug && row.type === 'list')) {
    return { ok: true as const, pending: desk.pending.filter((row) => row.status === 'open') };
  }
  desk.pending.unshift({
    id: `PEND-${Date.now()}`,
    type: 'list',
    slug,
    name,
    note: '首次上架要人批。公開頁仍寫報名後再計。',
    status: 'open',
    createdAt: new Date().toISOString(),
  });
  writeOpsDesk(desk);
  return { ok: true as const, pending: desk.pending.filter((row) => row.status === 'open') };
}

export function requestPrice(slug: string, name: string) {
  const desk = readOpsDesk();
  if (desk.pending.some((row) => row.status === 'open' && row.slug === slug && row.type === 'price')) {
    return { ok: true as const, pending: desk.pending.filter((row) => row.status === 'open') };
  }
  desk.pending.unshift({
    id: `PEND-${Date.now()}`,
    type: 'price',
    slug,
    name,
    note: '改價要人批。公開頁仍寫報名後再計。',
    status: 'open',
    createdAt: new Date().toISOString(),
  });
  writeOpsDesk(desk);
  return { ok: true as const, pending: desk.pending.filter((row) => row.status === 'open') };
}

export function requestRefund(orderId: string, name: string) {
  const desk = readOpsDesk();
  if (desk.pending.some((row) => row.status === 'open' && row.orderId === orderId && row.type === 'refund')) {
    return { ok: true as const, pending: desk.pending.filter((row) => row.status === 'open') };
  }
  desk.pending.unshift({
    id: `PEND-${Date.now()}`,
    type: 'refund',
    slug: '',
    name,
    note: '退款要人批。7 日內可申請。',
    status: 'open',
    createdAt: new Date().toISOString(),
    orderId,
  });
  writeOpsDesk(desk);
  return { ok: true as const, pending: desk.pending.filter((row) => row.status === 'open') };
}

export function decidePending(id: string, approve: boolean) {
  const desk = readOpsDesk();
  const row = desk.pending.find((item) => item.id === id && item.status === 'open');
  if (!row) return { ok: false as const, error: 'missing' };
  row.status = approve ? 'approved' : 'rejected';
  if (approve && row.type === 'list') setListedFlag(desk, row.slug, true);
  writeOpsDesk(desk);
  return { ok: true as const, pending: desk.pending.filter((item) => item.status === 'open') };
}

export function openPending() {
  return readOpsDesk().pending.filter((row) => row.status === 'open');
}

export function ordersCsv() {
  const desk = readOpsDesk();
  const header = 'id,createdAt,productName,qty,customerName,phone,note';
  const lines = desk.sales.map((sale) =>
    [sale.id, sale.createdAt, sale.productName, sale.qty, sale.customerName, sale.phone, sale.note]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',')
  );
  return [header, ...lines].join('\n');
}
