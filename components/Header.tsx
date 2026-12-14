"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname } from "next/navigation";
import type { Lang, SiteConfig } from "@/types";
import { SHELL_LABEL, SHELL_ORDER, shellActive, shellHref } from "@/lib/home-nav";
import LanguageSwitcher from "./LanguageSwitcher";
import MemberAuthNav from "./MemberAuthNav";

interface HeaderProps {
  lang: Lang;
  config: SiteConfig;
}

const NAV_LABEL: Record<Lang, string> = {
  "zh-hk": "主要",
  "zh-cn": "主要",
  en: "Main",
};

/** 頂欄：標誌、語言、會員。1280 起同一五個去向改成安靜的文字，不設左欄。 */
export default function Header({ lang, config }: HeaderProps) {
  const [logoError, setLogoError] = useState(false);
  const pathname = usePathname() || `/${lang}`;

  return (
    <header className="sticky top-0 z-50 h-14 border-b border-[#d9e4e4] bg-white text-[#082a2c]">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 sm:px-6">
        <Link href={`/${lang}`} className="flex min-w-0 items-center gap-2 hover:opacity-80">
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
            {!logoError ? (
              <Image
                src={config.logo}
                alt={config.siteName[lang]}
                width={36}
                height={36}
                className="object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="text-sm font-semibold text-[#f7931e]">BNC</span>
            )}
          </span>
          <span className="hidden truncate font-heading text-sm font-semibold text-[#082a2c] sm:block xl:max-w-[9rem]">
            {config.siteName[lang]}
          </span>
        </Link>

        <nav aria-label={NAV_LABEL[lang]} className="ml-2 hidden min-w-0 items-center gap-1 xl:flex">
          {SHELL_ORDER.map((key) => {
            const active = shellActive(key, pathname, lang);
            return (
              <Link
                key={key}
                href={shellHref(key, lang)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e] ${
                  active ? "bg-[#fff4e5] text-[#082a2c]" : "text-[#3e5254] hover:text-[#082a2c]"
                }`}
              >
                {active ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f7931e]" aria-hidden /> : null}
                {SHELL_LABEL[lang][key]}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <LanguageSwitcher lang={lang} />
          <MemberAuthNav lang={lang} />
        </div>
      </div>
    </header>
  );
}
