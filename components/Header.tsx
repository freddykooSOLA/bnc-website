"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Lang, SiteConfig } from "@/types";
import {
  HOME_NAV,
  HOME_NAV_ORDER,
  homeNavActive,
  homeNavHref,
  isHomePath,
} from "@/lib/home-nav";
import LanguageSwitcher from "./LanguageSwitcher";
import MemberAuthNav from "./MemberAuthNav";

interface HeaderProps {
  lang: Lang;
  config: SiteConfig;
}

const NAV_LABEL: Record<Lang, string> = {
  "zh-hk": "功能",
  "zh-cn": "功能",
  en: "Sections",
};

/** 共用頂欄。桌面列可換行，不固定 56px。外連開新分頁。較窄寬度用格網。 */
export default function Header({ lang, config }: HeaderProps) {
  const pathname = usePathname() || `/${lang}`;
  const [logoError, setLogoError] = useState(false);
  const onHome = isHomePath(pathname, lang);
  const labels = HOME_NAV[lang];
  const items = HOME_NAV_ORDER.map((key) => ({
    key,
    href: homeNavHref(key, lang, onHome),
    label: labels[key],
    active: homeNavActive(key, pathname, lang),
    external: key === "kit",
  }));

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#082a2c] text-white">
        <div className="mx-auto flex min-h-14 max-w-7xl flex-wrap items-center gap-x-2 gap-y-1 overflow-visible px-3 py-2 sm:px-6">
          <Link
            href={`/${lang}`}
            className="flex min-w-0 items-center gap-2 hover:opacity-80"
          >
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">
              {!logoError ? (
                <Image
                  src={config.logo}
                  alt={config.siteName[lang]}
                  width={32}
                  height={32}
                  className="object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="text-sm font-bold text-[#f7931e]">BNC</span>
              )}
            </span>
            <span className="hidden truncate font-heading text-sm font-bold sm:block xl:hidden">
              {config.siteName[lang]}
            </span>
          </Link>

          <nav
            aria-label={NAV_LABEL[lang]}
            className="ml-auto hidden min-w-0 flex-1 flex-wrap items-center justify-end gap-x-0.5 gap-y-1 xl:flex"
          >
            {items.map((item) =>
              item.external ? (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener"
                  className="whitespace-nowrap rounded-lg px-2 py-1 text-sm font-medium text-white hover:text-[#f7931e]"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-lg px-2 py-1 text-sm font-medium hover:text-[#f7931e] ${
                    item.active ? "text-[#f7931e]" : "text-white"
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1 xl:ml-2">
            <LanguageSwitcher lang={lang} />
            <MemberAuthNav lang={lang} />
          </div>
        </div>
      </header>

      <nav aria-label={NAV_LABEL[lang]} className="bg-[#f0f4f4] px-3 pb-3 pt-2 xl:hidden">
        <ul className="grid grid-cols-4 gap-2">
          {items.map((item) => (
            <li key={item.key} className="min-w-0">
              {item.external ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener"
                  className="flex min-h-11 items-center justify-center rounded-lg border border-[#d9e4e4] bg-white px-1 py-2 text-center text-[12px] font-semibold leading-tight text-[#082a2c] hover:border-[#f7931e] hover:text-[#b86308]"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={`flex min-h-11 items-center justify-center rounded-lg border bg-white px-1 py-2 text-center text-[12px] font-semibold leading-tight text-[#082a2c] hover:border-[#f7931e] hover:text-[#b86308] ${
                    item.active ? "border-[#f7931e]" : "border-[#d9e4e4]"
                  }`}
                >
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
