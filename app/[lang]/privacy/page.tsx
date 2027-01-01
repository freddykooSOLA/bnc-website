import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import type { Lang } from '@/types';

const COPY: Record<
  Lang,
  { title: string; h1: string; body: string[]; terms: string; refund: string; faq: string }
> = {
  'zh-hk': {
    title: '私隱 | BNC 籃球聯賽',
    h1: '私隱',
    body: [
      'BNC 籃球聯賽收集報名與商城訂單所需的姓名、電話、電郵與備註，只用來核對報名、簽到與訂單。',
      '資料不會賣給第三者。賽事數據由 ScoreLab 公開展示的比賽資料組成。',
      '如要查閱或更正個人資料，請電郵 bncsportshkg@gmail.com 或致電 +852 5240 0678。',
    ],
    terms: '商城條款',
    refund: '退款',
    faq: '常見問題',
  },
  'zh-cn': {
    title: '隐私 | BNC 篮球联赛',
    h1: '隐私',
    body: [
      'BNC 篮球联赛收集报名与商城订单所需的姓名、电话、电邮与备注，只用来核对报名、签到与订单。',
      '资料不会卖给第三者。赛事数据由 ScoreLab 公开展示的比赛资料组成。',
      '如要查阅或更正个人资料，请电邮 bncsportshkg@gmail.com 或致电 +852 5240 0678。',
    ],
    terms: '商城条款',
    refund: '退款',
    faq: '常见问题',
  },
  en: {
    title: 'Privacy | BNC Basketball League',
    h1: 'Privacy',
    body: [
      'BNC Basketball League collects the name, phone, email, and notes needed for registration and shop orders. The data is used to check entries, check-in, and orders.',
      'We do not sell personal data. Match data on this site comes from ScoreLab public results.',
      'To view or correct your data, email bncsportshkg@gmail.com or call +852 5240 0678.',
    ],
    terms: 'Shop terms',
    refund: 'Refunds',
    faq: 'FAQ',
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
        'zh-hk': COPY['zh-hk'].body[0],
        'zh-cn': COPY['zh-cn'].body[0],
        en: COPY.en.body[0],
      },
    },
    '/privacy'
  );
}

export default function PrivacyPage({ params }: { params: { lang: string } }) {
  if (!isValidLang(params.lang)) notFound();
  const lang: Lang = params.lang;
  const copy = COPY[lang];

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
        <h1 className="font-heading text-2xl font-bold text-balance text-[#082a2c]">{copy.h1}</h1>
        <div className="mt-4 space-y-3">
          {copy.body.map((line) => (
            <p key={line} className="rounded-lg border border-[#d9e4e4] bg-white p-4 text-sm leading-6 text-[#3e5254]">
              {line}
            </p>
          ))}
        </div>
        <p className="mt-4 text-sm">
          <Link href={`/${lang}/shop/terms`} className="font-semibold text-[#082a2c] underline">
            {copy.terms}
          </Link>
          {' · '}
          <Link href={`/${lang}/refund`} className="font-semibold text-[#082a2c] underline">
            {copy.refund}
          </Link>
          {' · '}
          <Link href={`/${lang}/faq`} className="font-semibold text-[#082a2c] underline">
            {copy.faq}
          </Link>
        </p>
      </div>
    </div>
  );
}
