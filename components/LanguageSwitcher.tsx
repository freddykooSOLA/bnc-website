'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Lang } from '@/types';
import { LANGUAGES, LANG_LABELS } from '@/lib/i18n';

interface LanguageSwitcherProps {
  lang: Lang;
}

/** 语言切换器 */
export default function LanguageSwitcher({ lang }: LanguageSwitcherProps) {
  const pathname = usePathname();

  /** 将当前路径转换为目标语言路径 */
  function getLangPath(targetLang: Lang): string {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length > 0 && LANGUAGES.includes(segments[0] as Lang)) {
      segments[0] = targetLang;
    } else {
      segments.unshift(targetLang);
    }
    return '/' + segments.join('/');
  }

  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-[#d9e4e4] bg-[#f5f7f7] p-0.5">
      {LANGUAGES.map((l) => (
        <Link
          key={l}
          href={getLangPath(l)}
          aria-current={l === lang ? "page" : undefined}
          className={`rounded-md px-2 py-1 text-xs font-semibold hover:underline hover:text-[#b86308] ${
            l === lang
              ? "bg-[#f7931e] text-[#082a2c]"
              : "text-[#3e5254] hover:text-[#f7931e]"
          }`}
          aria-label={`Switch to ${l}`}
        >
          {LANG_LABELS[l]}
        </Link>
      ))}
    </div>
  );
}
