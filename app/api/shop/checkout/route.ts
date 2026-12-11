import { NextResponse } from 'next/server';
import { buildOrder } from '@/lib/order-build';
import { saveOrder } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const built = buildOrder(body as Parameters<typeof buildOrder>[0]);
  if ('error' in built) {
    return NextResponse.json({ error: built.error }, { status: 400 });
  }

  try {
    const saved = await saveOrder(built.order);
    if (!saved.ok) {
      return NextResponse.json({ error: saved.error }, { status: 409 });
    }
    return NextResponse.json({ order: saved.order });
  } catch {
    return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  }
}