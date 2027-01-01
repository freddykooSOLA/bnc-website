import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import type { Lang } from '@/types';
import ReferralShare from '@/components/ReferralShare';

const TITLE: Record<Lang, string> = {
  'zh-hk': '推薦碼 | BNC 籃球聯賽',
  'zh-cn': '推荐码 | BNC 篮球联赛',
  en: 'Referral | BNC Basketball League',
};

const DESC: Record<Lang, string> = {
  'zh-hk': '把 BNC 推薦碼分享給隊友。結帳時可填推薦碼。',
  'zh-cn': '把 BNC 推荐码分享给队友。结账时可填推荐码。',
  en: 'Share a BNC referral code with teammates. Enter it at checkout.',
};

export async function generateMetadata({ params }: { params: { lang: string } }): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const lang = params.lang as Lang;
  return generatePageMetadata(
    lang,
    getConfig(),
    { title: TITLE, description: DESC },
    '/referral'
  );
}

export default function ReferralPage({ params }: { params: { lang: string } }) {
  if (!isValidLang(params.lang)) notFound();
  const lang: Lang = params.lang;
  const h1 = lang === 'en' ? 'Referral code' : lang === 'zh-cn' ? '推荐码' : '推薦碼';
  const body =
    lang === 'en'
      ? 'Share this code. Checkout can record the code. Commission is not listed here.'
      : lang === 'zh-cn'
        ? '把这个码分享给队友。结账时可填推荐码。本页不列佣金。'
        : '把這個碼分享給隊友。結帳時可填推薦碼。本頁不列佣金。';

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
        <h1 className="font-heading text-2xl font-bold text-balance text-[#082a2c]">{h1}</h1>
        <p className="mt-3 text-sm leading-6 text-[#3e5254]">{body}</p>
        <ReferralShare lang={lang} />
        <p className="mt-4 text-sm">
          <Link href={`/${lang}/shop`} className="font-semibold text-[#082a2c] underline">
            {lang === 'en' ? 'Shop' : '商城'}
          </Link>
        </p>
      </div>
    </div>
  );
}
