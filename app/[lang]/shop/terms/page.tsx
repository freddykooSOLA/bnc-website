import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import { SECTION_COPY } from '@/lib/section-copy';
import { SHOP_SECTION_PUBLIC } from '@/lib/public-catalog';
import { getCategory } from '@/lib/shop-catalog';
import type { Lang } from '@/types';

const HEAD: Record<
  Lang,
  {
    title: string;
    pay: string;
    offer: string;
    ship: string;
    returns: string;
    missing: string;
    refund: string;
  }
> = {
  'zh-hk': {
    title: '商城條款',
    pay: '付款',
    offer: '優惠',
    ship: '運費',
    returns: '退換',
    missing: '運費報名後再計。',
    refund: '收貨、取貨或服務確認後 7 日內可申請退款。',
  },
  'zh-cn': {
    title: '商城条款',
    pay: '付款',
    offer: '优惠',
    ship: '运费',
    returns: '退换',
    missing: '运费报名后再计。',
    refund: '收货、取货或服务确认后 7 日内可申请退款。',
  },
  en: {
    title: 'Shop terms',
    pay: 'Payment',
    offer: 'Offers',
    ship: 'Shipping',
    returns: 'Returns',
    missing: 'Ask after signup.',
    refund: 'You may apply for a refund within 7 days after receiving goods, pickup, or service confirmation.',
  },
};

export async function generateMetadata({ params }: { params: { lang: string } }): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  return generatePageMetadata(
    params.lang,
    getConfig(),
    {
      title: {
        'zh-hk': '商城條款 | BNC 籃球聯賽',
        'zh-cn': '商城条款 | BNC 篮球联赛',
        en: 'Shop terms | BNC Basketball League',
      },
      description: {
        'zh-hk': SECTION_COPY['zh-hk'].mockPay,
        'zh-cn': SECTION_COPY['zh-cn'].mockPay,
        en: SECTION_COPY.en.mockPay,
      },
    },
    '/shop/terms'
  );
}

export default function ShopTermsPage({ params }: { params: { lang: string } }) {
  if (!isValidLang(params.lang)) notFound();
  if (!SHOP_SECTION_PUBLIC) notFound();
  const lang: Lang = params.lang;
  const copy = SECTION_COPY[lang];
  const head = HEAD[lang];
  const recovery = getCategory('recovery');
  const offers = getCategory('offers');

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
        <Link
          href={`/${lang}/shop`}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#082a2c] underline hover:text-[#b86308]"
        >
          {copy.shop}
        </Link>
        <h1 className="font-heading text-2xl font-bold text-balance text-[#082a2c]">{head.title}</h1>
        <div className="mt-4 space-y-3">
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">{head.pay}</h2>
            {recovery ? <p className="mt-2 text-sm leading-6 text-[#3e5254]">{recovery.blurb[lang]}</p> : null}
            <p className="mt-2 text-sm leading-6 text-[#3e5254]">{copy.mockPay}</p>
          </section>
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">{head.offer}</h2>
            {offers ? <p className="mt-2 text-sm leading-6 text-[#3e5254]">{offers.blurb[lang]}</p> : null}
            <p className="mt-2 text-sm leading-6 text-[#3e5254]">{copy.offerUsed}</p>
          </section>
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">{head.ship}</h2>
            <p className="mt-2 text-sm leading-6 text-[#082a2c]">{head.missing}</p>
          </section>
          <section className="rounded-lg border border-[#d9e4e4] bg-white p-4">
            <h2 className="font-semibold text-[#082a2c]">{head.returns}</h2>
            <p className="mt-2 text-sm leading-6 text-[#082a2c]">{head.refund}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
