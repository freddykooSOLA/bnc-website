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

export interface OpsDesk {
  sales: PosSale[];
  customers: CrmCustomer[];
  stock: StockRow[];
  distributors: Distributor[];
  referralCodes: string[];
}

function emptyDesk(): OpsDesk {
  return {
    sales: [],
    customers: [],
    stock: [],
    distributors: [],
    referralCodes: ['BNC-TEAM'],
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
