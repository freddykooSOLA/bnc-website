'use client';

import { useEffect, useState } from 'react';
import type { Lang } from '@/types';

const CODE = 'BNC-TEAM';

export default function ReferralShare({ lang }: { lang: Lang }) {
  const [copied, setCopied] = useState(false);
  const [href, setHref] = useState(`/${lang}/shop/checkout?ref=${CODE}`);

  useEffect(() => {
    setHref(`${window.location.origin}/${lang}/shop/checkout?ref=${CODE}`);
  }, [lang]);

  const copyLabel = lang === 'en' ? 'Copy link' : lang === 'zh-cn' ? '复制连结' : '複製連結';
  const done = lang === 'en' ? 'Copied.' : lang === 'zh-cn' ? '已复制。' : '已複製。';
  const codeLabel = lang === 'en' ? 'Code' : lang === 'zh-cn' ? '推荐码' : '推薦碼';

  async function copy() {
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-4 rounded-lg border border-[#d9e4e4] bg-white p-4">
      <p className="text-sm text-[#3e5254]">{codeLabel}</p>
      <p className="mt-1 font-heading text-2xl font-bold text-[#082a2c]">{CODE}</p>
      <p className="mt-2 break-all text-sm text-[#3e5254]">{href}</p>
      <button type="button" className="btn-primary mt-3" onClick={copy}>
        {copyLabel}
      </button>
      {copied ? <p className="mt-2 text-sm text-[#082a2c]">{done}</p> : null}
    </div>
  );
}
