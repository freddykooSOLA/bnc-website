import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isValidLang } from '@/lib/i18n';
import { SECTION_COPY } from '@/lib/section-copy';
import { findOrder } from '@/lib/ledger';
import { isRef } from '@/lib/codes';
import { formatHkd } from '@/lib/shop-catalog';
import type { Lang } from '@/types';
import EventPaymentInstructions from '@/components/EventPaymentInstructions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function OrderPage({ params }: { params: { lang: string; ref: string } }) {
  if (!isValidLang(params.lang)) notFound();
  const ref = params.ref.toUpperCase();
  if (!isRef(ref, 'BNC-S')) notFound();
  const order = await findOrder(ref);
  if (!order) notFound();
  const lang: Lang = params.lang;
  const copy = SECTION_COPY[lang];

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-bold text-[#082a2c]">{copy.orderTitle}</h1>
        <p className="mt-3 text-sm text-[#3e5254]">{copy.orderMock}</p>
        <p className="mt-6 font-mono text-[#b86308]">{order.ref}</p>
        <p className="mt-2 font-semibold text-[#082a2c]">{order.name}</p>
        <ul className="mt-6 space-y-3">
          {order.lines.map((line, index) => (
            <li key={`${line.slug}-${index}`} className="rounded-lg border border-[#d9e4e4] bg-white p-4">
              <p className="font-semibold text-[#082a2c]">
                {line.name} × {line.qty}
              </p>
              <p className="text-sm text-[#3e5254]">
                {[line.size, line.color, line.teamName].filter(Boolean).join(' · ')}
              </p>
              <p className="text-sm font-semibold">{formatHkd(line.samplePriceHkd * line.qty)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 font-heading text-xl font-bold text-[#082a2c]">{formatHkd(order.sampleTotalHkd)}</p>
        <div className="mt-6">
          <EventPaymentInstructions lang={lang} />
        </div>
        <Link
          href={`/${lang}/shop`}
          className="mt-6 inline-block text-sm font-semibold text-[#b86308] hover:underline"
        >
          {copy.continueShop}
        </Link>
      </div>
    </div>
  );
}
