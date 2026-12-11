'use client';

import { useState } from 'react';
import { EVENT_SHEET_COPY } from '@/lib/event-sheet-copy';
import type { Lang } from '@/types';

function whatsappUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export default function EventSharePanel({
  lang,
  url,
  inviteText,
}: {
  lang: Lang;
  url: string;
  inviteText: string;
}) {
  const copy = EVENT_SHEET_COPY[lang];
  const [copied, setCopied] = useState<'link' | 'invite' | ''>('');

  async function copyText(text: string, key: 'link' | 'invite') {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(''), 2000);
    } catch {
      setCopied('');
    }
  }

  return (
    <div className="mt-6 space-y-4 border-t border-[#d9e4e4] pt-6">
      <h3 className="font-heading text-lg font-bold text-[#082a2c]">{copy.inviteHeading}</h3>
      <div>
        <p className="text-sm font-medium text-[#3e5254]">{copy.link}</p>
        <p className="mt-1 break-all text-sm text-[#082a2c]">{url}</p>
      </div>
      <pre className="whitespace-pre-wrap break-words text-sm text-[#082a2c] font-sans">{inviteText}</pre>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={() => copyText(url, 'link')}
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#d9e4e4] bg-white px-4 text-sm font-semibold text-[#082a2c] hover:border-[#f7931e] focus:outline-none focus:ring-2 focus:ring-[#f7931e]"
        >
          {copied === 'link' ? copy.copied : copy.copyLink}
        </button>
        <button
          type="button"
          onClick={() => copyText(inviteText, 'invite')}
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#d9e4e4] bg-white px-4 text-sm font-semibold text-[#082a2c] hover:border-[#f7931e] focus:outline-none focus:ring-2 focus:ring-[#f7931e]"
        >
          {copied === 'invite' ? copy.copied : copy.copyInvite}
        </button>
        <a
          href={whatsappUrl(inviteText)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#f7931e] px-4 text-sm font-semibold text-[#082a2c] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#f7931e]"
        >
          {copy.whatsapp}
        </a>
      </div>
    </div>
  );
}
