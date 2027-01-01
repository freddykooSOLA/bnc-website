'use client';

import { useEffect, useState } from 'react';

type Pending = { ref: string; name: string; eventTitle: string };

export default function AdminPendingStrip() {
  const [pending, setPending] = useState<Pending[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch('/api/admin/ops-desk')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setPending(data?.pending || []);
        setReady(true);
      })
      .catch(() => setReady(true));
  }, []);

  return (
    <section className="border-b border-[#d9e4e4] bg-white px-6 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-[#082a2c]">未完成項</h2>
          {!ready ? (
            <p className="text-sm text-[#3e5254]">載入中…</p>
          ) : pending.length === 0 ? (
            <p className="text-sm text-[#3e5254]">暫時沒有未簽到報名。</p>
          ) : (
            <p className="text-sm text-[#3e5254]">
              未簽到 {pending.length} 筆：{pending[0].name} · {pending[0].eventTitle}
            </p>
          )}
        </div>
        <a
          href="/admin/shop"
          className="inline-flex min-h-11 items-center rounded-lg bg-[#f7931e] px-3 text-sm font-semibold text-[#082a2c]"
        >
          商城後台
        </a>
      </div>
    </section>
  );
}
