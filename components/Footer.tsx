import type { ReactNode } from 'react';
import Link from 'next/link';
import { HOME_NAV, homeNavHref } from '@/lib/home-nav';
import type { Lang, SiteConfig } from '@/types';

interface FooterProps {
  lang: Lang;
  config: SiteConfig;
}

type SocialType = 'youtube' | 'facebook' | 'instagram' | 'whatsapp';

/** 社交图标 SVG */
function SocialIcon({ type }: { type: SocialType }) {
  const icons: Record<SocialType, ReactNode> = {
    youtube: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
    facebook: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
    instagram: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
    whatsapp: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.881 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    ),
  };
  return icons[type];
}

/** 全局页脚 */
export default function Footer({ lang, config }: FooterProps) {
  const socials: { type: SocialType; url: string; label: string }[] = [
    { type: 'youtube', url: config.socialLinks.youtube, label: 'YouTube' },
    { type: 'facebook', url: config.socialLinks.facebook, label: 'Facebook' },
    { type: 'instagram', url: config.socialLinks.instagram, label: 'Instagram' },
    { type: 'whatsapp', url: config.socialLinks.whatsapp, label: 'WhatsApp' },
  ];

  return (
    <footer className="bg-primary text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <Link href={`/${lang}/about`} className="text-sm text-white/80 hover:text-[#f7931e] hover:underline">
              {config.nav.about[lang]}
            </Link>
            <Link href={`/${lang}/faq`} className="mt-1 block text-sm text-white/80 hover:text-[#f7931e] hover:underline">
              {lang === 'en' ? 'FAQ' : lang === 'zh-cn' ? '常见问题' : '常見問題'}
            </Link>
            <Link href={`/${lang}/privacy`} className="mt-1 block text-sm text-white/80 hover:text-[#f7931e] hover:underline">
              {lang === 'en' ? 'Privacy' : lang === 'zh-cn' ? '隐私' : '私隱'}
            </Link>
            <Link href={`/${lang}/refund`} className="mt-1 block text-sm text-white/80 hover:text-[#f7931e] hover:underline">
              {lang === 'en' ? 'Refunds' : '退款'}
            </Link>
            <Link href={`/${lang}/shop/terms`} className="mt-1 block text-sm text-white/80 hover:text-[#f7931e] hover:underline">
              {lang === 'en' ? 'Shop terms' : lang === 'zh-cn' ? '商城条款' : '商城條款'}
            </Link>
            <Link href={`/${lang}/referral`} className="mt-1 block text-sm text-white/80 hover:text-[#f7931e] hover:underline">
              {lang === 'en' ? 'Referral' : lang === 'zh-cn' ? '推荐码' : '推薦碼'}
            </Link>
            <a
              href={homeNavHref('kit', lang, false)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-sm text-white/80 hover:text-[#f7931e] hover:underline"
            >
              {HOME_NAV[lang].kit}
            </a>
            <p className="text-white/70 text-sm mt-1">
              {config.footer.copyright[lang]}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {socials.map((s) => (
              <a
                key={s.type}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-orange hover:text-white transition-colors"
              >
                <SocialIcon type={s.type} />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-white/10 text-center">
          <p className="text-white/40 text-xs">
            Data powered by{' '}
            <a
              href="https://www.scorelab.tech/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-orange transition-colors"
            >
              ScoreLab
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
