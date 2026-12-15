import Link from "next/link";
import { HOME_NAV, homeNavHref, type HomeNavKey } from "@/lib/home-nav";
import type { Lang } from "@/types";

const LABEL: Record<Lang, string> = {
  "zh-hk": "功能",
  "zh-cn": "功能",
  en: "Sections",
};

/** 首頁圓鍵：6 個，對齊 App 殼 */
const KEYS: HomeNavKey[] = ["signup", "matches", "competitions", "shop", "videos", "account"];

const KEY_COLOR: Record<HomeNavKey, string> = {
  signup: "#f7931e",
  matches: "#082a2c",
  reports: "#3e5254",
  table: "#0a4a4e",
  videos: "#c45f00",
  competitions: "#0d5c5f",
  hall: "#5a6a6b",
  account: "#082a2c",
  shop: "#e07d0a",
  kit: "#b86308",
};

const SHORT: Record<Lang, Partial<Record<HomeNavKey, string>>> = {
  "zh-hk": {
    signup: "活動",
    matches: "比賽",
    competitions: "賽事",
    shop: "商城",
    videos: "影片",
    account: "會員",
  },
  "zh-cn": {
    signup: "活动",
    matches: "比赛",
    competitions: "赛事",
    shop: "商城",
    videos: "影片",
    account: "会员",
  },
  en: {
    signup: "Events",
    matches: "Games",
    competitions: "Cups",
    shop: "Shop",
    videos: "Video",
    account: "Me",
  },
};

function TileIcon({ name }: { name: HomeNavKey }) {
  const common = "h-5 w-5";
  switch (name) {
    case "signup":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <rect x="4" y="7" width="16" height="14" rx="2" />
        </svg>
      );
    case "matches":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18M3 12h18" />
        </svg>
      );
    case "competitions":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4z" />
        </svg>
      );
    case "shop":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M6 7h12l-1 12H7L6 7z" />
          <path d="M9 7V5a3 3 0 0 1 6 0v2" />
        </svg>
      );
    case "videos":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <rect x="3" y="6" width="13" height="12" rx="2" />
          <path d="m16 10 5-3v10l-5-3z" />
        </svg>
      );
    case "account":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}

export default function HomeFunctionGrid({ lang }: { lang: Lang; query?: string }) {
  const labels = SHORT[lang];
  return (
    <nav className="bnc-keys" aria-label={LABEL[lang]}>
      {KEYS.map((key) => (
        <Link key={key} href={homeNavHref(key, lang, true)} className="bnc-key">
          <span className="bnc-key-circle" style={{ background: KEY_COLOR[key] }} aria-hidden>
            <TileIcon name={key} />
          </span>
          <span className="bnc-key-label">{labels[key] ?? HOME_NAV[lang][key]}</span>
        </Link>
      ))}
    </nav>
  );
}
