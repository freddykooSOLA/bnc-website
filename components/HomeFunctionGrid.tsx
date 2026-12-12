import Image from "next/image";
import Link from "next/link";
import { HOME_NAV, HOME_TILES, homeNavHref, type HomeNavKey } from "@/lib/home-nav";
import type { Lang } from "@/types";

const LABEL: Record<Lang, string> = {
  "zh-hk": "功能",
  "zh-cn": "功能",
  en: "Sections",
};

const NONE: Record<Lang, string> = {
  "zh-hk": "沒有相符項目",
  "zh-cn": "没有相符项目",
  en: "Nothing matches",
};

/** 站上已有的聯賽橫幅。八格用不同裁切，不再用白底只寫字。 */
const COURT = "/uploads/hero-bg.webp";

const CROP: Record<HomeNavKey, string> = {
  signup: "18% 42%",
  matches: "40% 38%",
  reports: "62% 46%",
  table: "84% 40%",
  videos: "28% 62%",
  competitions: "52% 58%",
  hall: "74% 64%",
  account: "90% 55%",
  shop: "50% 50%",
  kit: "50% 50%",
};

/** 首頁八格，4 列 2 行。只出現在首頁，不放進底欄。 */
export default function HomeFunctionGrid({ lang, query = "" }: { lang: Lang; query?: string }) {
  const labels = HOME_NAV[lang];
  const needle = query.trim().toLowerCase();
  const tiles = HOME_TILES.filter((key) => !needle || labels[key].toLowerCase().includes(needle));

  if (tiles.length === 0) {
    return <p className="text-sm text-[#082a2c]">{NONE[lang]}</p>;
  }

  return (
    <nav aria-label={LABEL[lang]}>
      <ul className="grid grid-cols-4 gap-2">
        {tiles.map((key) => (
          <li key={key} className="min-w-0">
            <Link
              href={homeNavHref(key, lang, true)}
              className="flex min-h-[5.5rem] flex-col overflow-hidden rounded-xl bg-[#082a2c] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
            >
              <span className="relative block h-12 w-full xl:h-20">
                <Image
                  src={COURT}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-cover"
                  style={{ objectPosition: CROP[key] }}
                />
              </span>
              <span className="flex flex-1 items-center justify-center px-1 py-1 text-center text-[12px] font-medium leading-tight">
                {labels[key]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
