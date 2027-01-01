import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { searchRegistrations } from '@/lib/ledger';
import {
  addDistributor,
  addReferralCode,
  readOpsDesk,
  recordPosSale,
  setStock,
} from '@/lib/ops-desk';
import { publicShopProducts } from '@/lib/shop-catalog';

export const dynamic = 'force-dynamic';

async function requireAdmin() {
  const session = await getSession();
  return session.isLoggedIn;
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  try {
    const desk = readOpsDesk();
    const registrations = await searchRegistrations('');
    const pending = registrations.filter((row) => !row.checkedInAt);
    const products = publicShopProducts().map((product) => {
      const stock = desk.stock.find((row) => row.slug === product.slug);
      return {
        slug: product.slug,
        name: product.name['zh-hk'],
        qty: stock?.qty ?? null,
      };
    });
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const todayKey = `${y}-${m}-${d}`;
    const todaySales = desk.sales.filter((sale) => {
      const local = new Date(sale.createdAt);
      const key = `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, '0')}-${String(local.getDate()).padStart(2, '0')}`;
      return key === todayKey;
    });
    return NextResponse.json({
      pending,
      sales: desk.sales,
      customers: desk.customers,
      products,
      distributors: desk.distributors,
      referralCodes: desk.referralCodes,
      report: {
        todayCount: todaySales.length,
        totalCount: desk.sales.length,
        customerCount: desk.customers.length,
        pendingCount: pending.length,
      },
    });
  } catch {
    return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }
  const action = String(body.action || '');
  try {
    if (action === 'pos') {
      const result = recordPosSale({
        productSlug: String(body.productSlug || ''),
        productName: String(body.productName || ''),
        qty: Math.floor(Number(body.qty) || 0),
        customerName: String(body.customerName || ''),
        phone: String(body.phone || ''),
        note: String(body.note || ''),
      });
      if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: result.error === 'stock' ? 409 : 400 });
      }
      return NextResponse.json({ sale: result.sale });
    }
    if (action === 'stock') {
      const slug = String(body.slug || '');
      const raw = body.qty;
      const qty = raw === null || raw === '' ? null : Math.floor(Number(raw));
      if (!slug || (qty != null && (!Number.isFinite(qty) || qty < 0))) {
        return NextResponse.json({ error: 'missing' }, { status: 400 });
      }
      return NextResponse.json({ stock: setStock(slug, qty) });
    }
    if (action === 'distributor') {
      const result = addDistributor(String(body.name || ''), String(body.code || ''));
      if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
      return NextResponse.json({ distributors: result.distributors });
    }
    if (action === 'referral') {
      const result = addReferralCode(String(body.code || ''));
      if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
      return NextResponse.json({ referralCodes: result.referralCodes });
    }
    return NextResponse.json({ error: 'unknown_action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  }
}
