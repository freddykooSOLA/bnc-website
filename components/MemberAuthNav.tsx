"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import type { Lang } from "@/types";
import { HOME_NAV } from "@/lib/home-nav";

const SIGN_OUT: Record<Lang, string> = {
  "zh-hk": "登出",
  "zh-cn": "登出",
  en: "Sign out",
};

/** 頂欄會員狀態。brand＝品牌色頂欄（亮橙漸變登入鈕）。 */
export default function MemberAuthNav({ lang, brand = false }: { lang: Lang; brand?: boolean }) {
  const { data: session, status } = useSession();
  const accountLabel = HOME_NAV[lang].account;
  const loginCopy: Record<Lang, string> = {
    "zh-hk": "會員登入",
    "zh-cn": "会员登录",
    en: "Sign in",
  };

  if (status === "loading" || !session?.user) {
    return (
      <Link
        href={`/${lang}/account`}
        className={
          brand
            ? "bnc-login-chip inline-flex min-h-11 items-center whitespace-nowrap rounded-xl px-3 text-sm font-bold text-white hover:brightness-110 xl:inline-flex"
            : "inline-flex min-h-11 items-center whitespace-nowrap px-1 text-sm font-semibold text-[#082a2c] hover:text-[#f7931e] xl:hidden"
        }
      >
        {brand ? loginCopy[lang] : accountLabel}
      </Link>
    );
  }

  const label = session.user.name || session.user.email || accountLabel;

  return (
    <div className="flex items-center gap-1">
      <Link
        href={`/${lang}/account`}
        className={`inline-flex min-h-11 max-w-[5rem] items-center truncate text-xs font-semibold ${
          brand ? "text-white hover:text-[#ffd9a8]" : "text-[#082a2c] hover:text-[#f7931e]"
        }`}
        title={label}
      >
        {label}
      </Link>
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: `/${lang}` })}
        className={`inline-flex min-h-11 items-center bg-transparent px-1 text-xs font-semibold ${
          brand ? "text-white/85 hover:text-white" : "text-[#3e5254] hover:text-[#f7931e]"
        }`}
      >
        {SIGN_OUT[lang]}
      </button>
    </div>
  );
}
