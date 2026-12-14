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

/** 頂欄會員狀態。未登入仍顯示「會員」，去帳戶頁。1280 頂欄文字已有會員，避免再重複一次。 */
export default function MemberAuthNav({ lang }: { lang: Lang }) {
  const { data: session, status } = useSession();
  const accountLabel = HOME_NAV[lang].account;

  if (status === "loading" || !session?.user) {
    return (
      <Link
        href={`/${lang}/account`}
        className="inline-flex min-h-11 items-center whitespace-nowrap px-1 text-sm font-semibold text-[#082a2c] hover:text-[#f7931e] xl:hidden"
      >
        {accountLabel}
      </Link>
    );
  }

  const label = session.user.name || session.user.email || accountLabel;

  return (
    <div className="flex items-center gap-1">
      <Link
        href={`/${lang}/account`}
        className="inline-flex min-h-11 max-w-[5rem] items-center truncate text-xs font-semibold text-[#082a2c] hover:text-[#f7931e]"
        title={label}
      >
        {label}
      </Link>
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: `/${lang}` })}
        className="inline-flex min-h-11 items-center bg-transparent px-1 text-xs font-semibold text-[#3e5254] hover:text-[#f7931e]"
      >
        {SIGN_OUT[lang]}
      </button>
    </div>
  );
}
