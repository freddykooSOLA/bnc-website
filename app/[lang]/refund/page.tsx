import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import type { Lang } from '@/types';

const COPY: Record<
  Lang,
  {
    title: string;
    h1: string;
    refund: string;
    price: string;
    how: string;
    terms: string;
    privacy: string;
    faq: string;
    about: string;
  }
> = {
  'zh-hk': {
    title: '退款 | BNC 籃球聯賽',
    h1: '退款',
    refund: '收貨、取貨或服務確認後 7 日內可申請退款。',
    price: '價錢報名後再計。',
    how: '請用 WhatsApp、電話或電郵提出，並寫明訂單或報名編號。',
    terms: '商城條款',
    privacy: '私隱',
    faq: '常見問題',
    about: '關於我們',
  },
  'zh-cn': {
    title: '退款 | BNC 篮球联赛',
    h1: '退款',
    refund: '收货、取货或服务确认后 7 日内可申请退款。',
    price: '价钱报名后再计。',
    how: '请用 WhatsApp、电话或电邮提出，并写明订单或报名编号。',
    terms: '商城条款',
    privacy: '隐私',
    faq: '常见问题',
    about: '关于我们',
  },
  en: {
    title: 'Refunds | BNC Basketball League',
    h1: 'Refunds',
    refund:
      'You may apply for a refund within 7 days after receiving goods, pickup, or service confirmation.',
    price: 'Ask after signup.',
    how: 'Apply by WhatsApp, phone, or email, and include the order or registration number.',
    terms: 'Shop terms',
    privacy: 'Privacy',
    faq: 'FAQ',
    about: 'About',
  },
};

export async function generateMetadata({ params }: { params: { lang: string } }): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const lang = params.lang as Lang;
  return generatePageMetadata(
    lang,
    getConfig(),
    {
      title: { 'zh-hk': COPY['zh-hk'].title, 'zh-cn': COPY['zh-cn'].title, en: COPY.en.title },
      description: {
        'zh-hk': COPY['zh-hk'].refund,
        'zh-cn': COPY['zh-cn'].refund,
        en: COPY.en.refund,
      },
    },
    '/refund'
  );
}

export default function RefundPage({ params }: { params: { lang: string } }) {
  if (!isValidLang(params.lang)) notFound();
  const lang: Lang = params.lang;
  const copy = COPY[lang];
  const config = getConfig();
  const siteName = config.siteName[lang];
  const address = config.contact.address[lang];
  const phone = config.contact.phone;
  const email = config.contact.email;
  const whatsapp = config.socialLinks.whatsapp;

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
        <h1 className="font-heading text-2xl font-bold text-balance text-[#082a2c]">{copy.h1}</h1>
        <div className="mt-4 space-y-3">
          <p className="rounded-lg border border-[#d9e4e4] bg-white p-4 text-sm leading-6 text-[#3e5254]">
            {siteName}
          </p>
          <p className="rounded-lg border border-[#d9e4e4] bg-white p-4 text-sm leading-6 text-[#3e5254]">
            {address}
          </p>
          <p className="rounded-lg border border-[#d9e4e4] bg-white p-4 text-sm leading-6 text-[#082a2c]">
            {copy.refund}
          </p>
          <p className="rounded-lg border border-[#d9e4e4] bg-white p-4 text-sm leading-6 text-[#3e5254]">
            {copy.price}
          </p>
          <p className="rounded-lg border border-[#d9e4e4] bg-white p-4 text-sm leading-6 text-[#3e5254]">
            {copy.how}
          </p>
          <p className="rounded-lg border border-[#d9e4e4] bg-white p-4 text-sm leading-6 text-[#3e5254]">
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#082a2c] underline hover:text-[#b86308]"
            >
              WhatsApp
            </a>
            {' · '}
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="font-semibold text-[#082a2c] underline hover:text-[#b86308]">
              {phone}
            </a>
            {' · '}
            <a href={`mailto:${email}`} className="font-semibold text-[#082a2c] underline hover:text-[#b86308]">
              {email}
            </a>
          </p>
        </div>
        <p className="mt-4 text-sm">
          <Link href={`/${lang}/shop/terms`} className="font-semibold text-[#082a2c] underline hover:text-[#b86308]">
            {copy.terms}
          </Link>
          {' · '}
          <Link href={`/${lang}/privacy`} className="font-semibold text-[#082a2c] underline hover:text-[#b86308]">
            {copy.privacy}
          </Link>
          {' · '}
          <Link href={`/${lang}/faq`} className="font-semibold text-[#082a2c] underline hover:text-[#b86308]">
            {copy.faq}
          </Link>
          {' · '}
          <Link href={`/${lang}/about`} className="font-semibold text-[#082a2c] underline hover:text-[#b86308]">
            {copy.about}
          </Link>
        </p>
      </div>
    </div>
  );
}
