import Link from "next/link";
import { HOME_NAV, HOME_TILES, homeNavHref } from "@/lib/home-nav";
import type { Lang } from "@/types";

const LABEL: Record<Lang, string> = {
  "zh-hk": "功能",
  "zh-cn": "功能",
  en: "Sections",
};

/** 首頁八格，4 列 2 行。只出現在首頁，不放進底欄。 */
export default function HomeFunctionGrid({ lang }: { lang: Lang }) {
  const labels = HOME_NAV[lang];

  return (
    <nav aria-label={LABEL[lang]} className="mx-auto max-w-7xl px-3 pt-3 sm:px-6">
      <ul className="grid grid-cols-4 gap-2">
        {HOME_TILES.map((key) => (
          <li key={key} className="min-w-0">
            <Link
              href={homeNavHref(key, lang, true)}
              className="flex min-h-11 items-center justify-center rounded-lg border border-[#d9e4e4] bg-white px-1 py-2 text-center text-[12px] font-semibold leading-tight text-[#082a2c] hover:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
            >
              {labels[key]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
