'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Lang } from '@/types';
import { SECTION_COPY } from '@/lib/section-copy';
import { clearCart, readCart, type CartLine } from '@/lib/cart-client';

export default function CheckoutForm({ lang }: { lang: Lang }) {
  const copy = SECTION_COPY[lang];
  const router = useRouter();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setLines(readCart());
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) setReferralCode(ref);
  }, []);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      const response = await fetch('/api/shop/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, note, lines, lang, referralCode }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.error === 'offer_used') setError(copy.offerUsed);
        else setError(data.error || copy.required);
        return;
      }
      clearCart();
      router.push(`/${lang}/shop/order/${data.order.ref}`);
    } catch {
      setError(copy.required);
    } finally {
      setPending(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="rounded-lg border border-[#d9e4e4] bg-white p-6">
        <p className="mb-4">{copy.emptyCart}</p>
        <Link href={`/${lang}/shop`} className="btn-primary">
          {copy.continueShop}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-4 rounded-lg border border-[#d9e4e4] bg-white p-6">
      <p className="rounded-lg border border-[#d9e4e4] bg-[#f0f4f4] px-3 py-2 text-sm text-[#082a2c]">{copy.mockPay}</p>
      <label className="block text-sm">
        <span className="font-medium text-[#082a2c]">{copy.name}</span>
        <input required value={name} onChange={(event) => setName(event.target.value)} className="input-field mt-1" />
      </label>
      <label className="block text-sm">
        <span className="font-medium text-[#082a2c]">{copy.phone}</span>
        <input required value={phone} onChange={(event) => setPhone(event.target.value)} className="input-field mt-1" />
      </label>
      <label className="block text-sm">
        <span className="font-medium text-[#082a2c]">{copy.email}</span>
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="input-field mt-1" />
        <span className="mt-1 block text-xs text-[#3e5254]">{copy.contactOptional}</span>
      </label>
      <label className="block text-sm">
        <span className="font-medium text-[#082a2c]">{copy.note}</span>
        <textarea value={note} maxLength={400} onChange={(event) => setNote(event.target.value)} className="input-field mt-1" rows={3} />
      </label>
      <label className="block text-sm">
        <span className="font-medium text-[#082a2c]">
          {lang === 'en' ? 'Referral code (optional)' : lang === 'zh-cn' ? '推荐码（可选）' : '推薦碼（可選）'}
        </span>
        <input value={referralCode} onChange={(event) => setReferralCode(event.target.value)} className="input-field mt-1" />
      </label>
      {error && <p className="text-sm text-[#082a2c]">{error}</p>}
      <button type="submit" className="btn-primary" disabled={pending}>
        {copy.placeOrder}
      </button>
    </form>
  );
}
