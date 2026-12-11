"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SHELL_LABEL, SHELL_ORDER, shellActive, shellHref, type ShellKey } from "@/lib/home-nav";
import type { Lang } from "@/types";

const NAV_LABEL: Record<Lang, string> = {
  "zh-hk": "主要",
  "zh-cn": "主要",
  en: "Main",
};

function Icon({ name }: { name: ShellKey }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-5 w-5 shrink-0",
    "aria-hidden": true as const,
  };
  const paths: Record<ShellKey, ReactNode> = {
    home: <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />,
    competitions: (
      <>
        <path d="M7 4h10v3a5 5 0 0 1-10 0V4Z" />
        <path d="M7 6H5a2 2 0 0 0 0 4h2" />
        <path d="M17 6h2a2 2 0 0 1 0 4h-2" />
        <path d="M12 12v3" />
        <path d="M9 20h6" />
        <path d="M10 15h4v5h-4v-5Z" />
      </>
    ),
    signup: (
      <>
        <path d="M8 4h8a1 1 0 0 1 1 1v15l-5-2.5L7 20V5a1 1 0 0 1 1-1Z" />
        <path d="M9.5 8h5" />
        <path d="M9.5 11.5h5" />
      </>
    ),
    shop: (
      <>
        <path d="M6 8h12l-1 12H7L6 8Z" />
        <path d="M9 8V7a3 3 0 0 1 6 0v1" />
      </>
    ),
    account: (
      <>
        <circle cx="12" cy="8" r="3" />
        <path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" />
      </>
    ),
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function Item({
  lang,
  itemKey,
  pathname,
  wide,
}: {
  lang: Lang;
  itemKey: ShellKey;
  pathname: string;
  wide: boolean;
}) {
  const active = shellActive(itemKey, pathname, lang);
  const label = SHELL_LABEL[lang][itemKey];
  return (
    <Link
      href={shellHref(itemKey, lang)}
      aria-current={active ? "page" : undefined}
      className={
        wide
          ? `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e] ${
              active ? "bg-[#f7931e] text-[#082a2c]" : "text-[#3e5254] hover:bg-[#f0f4f4]"
            }`
          : `flex h-16 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-[11px] font-semibold leading-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#f7931e] ${
              active ? "bg-[#f7931e] text-[#082a2c]" : "text-[#3e5254]"
            }`
      }
    >
      <Icon name={itemKey} />
      <span className={wide ? "truncate" : "max-w-full"}>{label}</span>
    </Link>
  );
}

/** 手機底欄；1280 起同一五個去向改到左側。 */
export default function ShellNav({ lang }: { lang: Lang }) {
  const pathname = usePathname() || `/${lang}`;

  return (
    <>
      <nav
        aria-label={NAV_LABEL[lang]}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#d9e4e4] bg-white xl:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="grid grid-cols-5">
          {SHELL_ORDER.map((key) => (
            <li key={key} className="min-w-0">
              <Item lang={lang} itemKey={key} pathname={pathname} wide={false} />
            </li>
          ))}
        </ul>
      </nav>
      <nav
        aria-label={NAV_LABEL[lang]}
        className="fixed inset-y-0 left-0 z-40 hidden w-44 flex-col border-r border-[#d9e4e4] bg-white px-3 py-4 xl:flex"
      >
        <ul className="flex flex-col gap-1">
          {SHELL_ORDER.map((key) => (
            <li key={key}>
              <Item lang={lang} itemKey={key} pathname={pathname} wide />
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
