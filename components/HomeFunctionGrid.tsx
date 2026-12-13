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

function TileIcon({ name }: { name: HomeNavKey }) {
  const common = "h-7 w-7";
  switch (name) {
    case "signup":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <rect x="4" y="7" width="16" height="14" rx="2" />
          <path d="M9 12h6M9 16h4" />
        </svg>
      );
    case "matches":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18M3 12h18" />
          <path d="M5.5 5.5c2.5 2 5 3 6.5 3s4-1 6.5-3M5.5 18.5c2.5-2 5-3 6.5-3s4 1 6.5 3" />
        </svg>
      );
    case "reports":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M4 19V5M4 19h16" />
          <path d="M8 15v-4M12 15V8M16 15v-6" />
        </svg>
      );
    case "table":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 10h18M9 4v16M15 4v16" />
        </svg>
      );
    case "videos":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <rect x="3" y="6" width="13" height="12" rx="2" />
          <path d="m16 10 5-3v10l-5-3z" />
        </svg>
      );
    case "competitions":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4z" />
          <path d="M7 6H4a3 3 0 0 0 3 3M17 6h3a3 3 0 0 1-3 3" />
        </svg>
      );
    case "hall":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M12 3 4 9v12h16V9l-8-6z" />
          <path d="M9 21v-8h6v8" />
        </svg>
      );
    case "account":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <rect x="4" y="4" width="16" height="16" rx="3" />
        </svg>
      );
  }
}

/** 首頁八格，4 列 2 行。線條 icon，不用相片裁切。 */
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
              className="flex min-h-[5.5rem] flex-col items-center justify-center gap-1.5 rounded-xl border border-[#d7e2e3] bg-white px-1 py-2 text-[#082a2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
            >
              <span className="text-[#f7931e]">
                <TileIcon name={key} />
              </span>
              <span className="text-center text-[12px] font-medium leading-tight">{labels[key]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
