'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Lang } from '@/types';
import { SECTION_COPY } from '@/lib/section-copy';
import { formatHkd, getProduct } from '@/lib/shop-catalog';
import { readCart, removeLine, updateQty, type CartLine } from '@/lib/cart-client';

export default function CartView({ lang }: { lang: Lang }) {
  const copy = SECTION_COPY[lang];
  const [lines, setLines] = useState<CartLine[]>([]);

  useEffect(() => {
    const sync = () => setLines(readCart());
    sync();
    window.addEventListener('bnc-cart', sync);
    return () => window.removeEventListener('bnc-cart', sync);
  }, []);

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

  const total = lines.reduce((sum, line) => {
    const product = getProduct(line.slug);
    return sum + (product?.listed ? product.samplePriceHkd * line.qty : 0);
  }, 0);

  return (
    <div className="space-y-4">
      {lines.map((line, index) => {
        const product = getProduct(line.slug);
        if (!product?.listed) return null;
        const color = product.colors.find((item) => item.id === line.color);
        const lineTotal = product.samplePriceHkd * line.qty;
        return (
          <div
            key={`${line.slug}-${index}`}
            className="flex flex-col justify-between gap-4 rounded-lg border border-[#d9e4e4] bg-white p-6 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold text-[#082a2c]">{product.name[lang]}</p>
              <p className="text-sm text-[#3e5254]">
                {[line.size, color?.label[lang], line.teamName].filter(Boolean).join(' · ')}
              </p>
              {product.compareAtHkd && product.limitOnce ? (
                <p className="mt-1 text-sm">
                  <span className="text-[#3e5254] line-through">{formatHkd(product.compareAtHkd)}</span>
                  <span className="ml-2 font-semibold">{formatHkd(lineTotal)}</span>
                </p>
              ) : (
                <p className="mt-1 text-sm font-semibold">{formatHkd(lineTotal)}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              {product.limitOnce ? (
                <span className="text-sm text-[#3e5254]">1</span>
              ) : (
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={line.qty}
                  onChange={(event) => updateQty(index, Number(event.target.value))}
                  className="input-field w-20"
                />
              )}
              <button
                type="button"
                className="text-sm text-[#3e5254] hover:text-[#082a2c]"
                onClick={() => removeLine(index)}
              >
                ×
              </button>
            </div>
          </div>
        );
      })}
      <p className="font-heading text-xl font-bold text-[#082a2c]">{formatHkd(total)}</p>
      <Link href={`/${lang}/shop/checkout`} className="btn-primary">
        {copy.checkout}
      </Link>
    </div>
  );
}
