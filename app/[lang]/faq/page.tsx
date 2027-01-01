import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import { siteFaqItems } from '@/lib/site-faq';
import type { Lang } from '@/types';

const TITLE: Record<Lang, string> = {
  'zh-hk': '常見問題 | BNC 籃球聯賽',
  'zh-cn': '常见问题 | BNC 篮球联赛',
  en: 'FAQ | BNC Basketball League',
};

const DESC: Record<Lang, string> = {
  'zh-hk': 'BNC 是誰、聯賽做甚麼、怎樣報名、怎樣聯絡、退款 7 日。',
  'zh-cn': 'BNC 是谁、联赛做什么、怎样报名、怎样联络、退款 7 日。',
  en: 'Who BNC is, what the league does, how to register, contact, and 7-day refunds.',
};

const HEAD: Record<Lang, string> = {
  'zh-hk': '常見問題',
  'zh-cn': '常见问题',
  en: 'FAQ',
};

export async function generateMetadata({ params }: { params: { lang: string } }): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const lang = params.lang as Lang;
  return generatePageMetadata(
    lang,
    getConfig(),
    { title: { 'zh-hk': TITLE['zh-hk'], 'zh-cn': TITLE['zh-cn'], en: TITLE.en }, description: DESC },
    '/faq'
  );
}

export default function FaqPage({ params }: { params: { lang: string } }) {
  if (!isValidLang(params.lang)) notFound();
  const lang: Lang = params.lang;
  const items = siteFaqItems(lang);
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  return (
    <div className="bg-[#f0f4f4]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
        <h1 className="font-heading text-2xl font-bold text-balance text-[#082a2c]">{HEAD[lang]}</h1>
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <section key={item.question} className="rounded-lg border border-[#d9e4e4] bg-white p-4">
              <h2 className="font-semibold text-balance text-[#082a2c]">{item.question}</h2>
              <p className="mt-2 text-sm leading-6 text-[#3e5254]">{item.answer}</p>
            </section>
          ))}
        </div>
        <p className="mt-4 text-sm">
          <Link href={`/${lang}/shop/terms`} className="font-semibold text-[#082a2c] underline hover:text-[#b86308]">
            {lang === 'en' ? 'Shop terms' : lang === 'zh-cn' ? '商城条款' : '商城條款'}
          </Link>
          {' · '}
          <Link href={`/${lang}/refund`} className="font-semibold text-[#082a2c] underline hover:text-[#b86308]">
            {lang === 'en' ? 'Refunds' : '退款'}
          </Link>
          {' · '}
          <Link href={`/${lang}/privacy`} className="font-semibold text-[#082a2c] underline hover:text-[#b86308]">
            {lang === 'en' ? 'Privacy' : lang === 'zh-cn' ? '隐私' : '私隱'}
          </Link>
        </p>
      </div>
    </div>
  );
}
