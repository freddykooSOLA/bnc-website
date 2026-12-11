"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { Lang, SiteConfig } from "@/types";
import LanguageSwitcher from "./LanguageSwitcher";
import MemberAuthNav from "./MemberAuthNav";

interface HeaderProps {
  lang: Lang;
  config: SiteConfig;
}

/** 頂欄只留標誌、語言、會員。導航在底欄，1280 起改左側。 */
export default function Header({ lang, config }: HeaderProps) {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-50 h-14 bg-[#082a2c] text-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 sm:px-6">
        <Link href={`/${lang}`} className="flex min-w-0 items-center gap-2 hover:opacity-80">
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
          <span className="hidden truncate font-heading text-sm font-bold sm:block">
            {config.siteName[lang]}
          </span>
        </Link>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <LanguageSwitcher lang={lang} />
          <MemberAuthNav lang={lang} />
        </div>
      </div>
    </header>
  );
}
