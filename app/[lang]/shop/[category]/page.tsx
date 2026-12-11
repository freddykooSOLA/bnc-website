import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import { SECTION_COPY } from '@/lib/section-copy';
import { SHOP_SECTION_PUBLIC } from '@/lib/public-catalog';
import {
  formatHkd,
  getCategory,
  publicProductsInCategory,
  type ShopCategoryId,
  type ShopProduct,
} from '@/lib/shop-catalog';
import type { Lang } from '@/types';

export async function generateMetadata({
  params,
}: {
  params: { lang: string; category: string };
}): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const category = getCategory(params.category);
  if (!category) return {};
  return generatePageMetadata(
    params.lang,
    getConfig(),
    { title: category.name, description: category.blurb },
    `/shop/${category.id}`
  );
}

function ProductCard({ lang, product, href }: { lang: Lang; product: ShopProduct; href: string }) {
  return (
    <Link
      href={href}
      className="flex h-full flex-col rounded-lg border border-[#d9e4e4] bg-white p-4 text-[#082a2c] hover:border-[#f7931e]"
    >
      {product.image ? (
        <div className="relative mb-4 aspect-square w-full overflow-hidden rounded-lg bg-[#f0f4f4]">
          <Image src={product.image} alt="" fill className="object-cover" sizes="(max-width:1280px) 33vw, 320px" />
        </div>
      ) : null}
      {product.sku ? <p className="text-xs text-[#3e5254]">{product.sku}</p> : null}
      <h2 className="mt-1 font-semibold leading-snug">{product.name[lang]}</h2>
      {product.compareAtHkd ? (
        <p className="mt-auto pt-3 text-sm">
          <span className="text-[#3e5254] line-through">{formatHkd(product.compareAtHkd)}</span>
          <span className="ml-2 font-heading text-lg font-bold">{formatHkd(product.samplePriceHkd)}</span>
        </p>
      ) : (
        <p className="mt-auto pt-3 font-heading text-lg font-bold">{formatHkd(product.samplePriceHkd)}</p>
      )}
    </Link>
  );
}

export default function CategoryPage({ params }: { params: { lang: string; category: string } }) {
  if (!isValidLang(params.lang)) notFound();
  if (!SHOP_SECTION_PUBLIC) notFound();
  const category = getCategory(params.category);
  if (!category) notFound();
  const lang: Lang = params.lang;
  const copy = SECTION_COPY[lang];
  const products = publicProductsInCategory(category.id as ShopCategoryId);
  if (products.length === 0) notFound();

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link href={`/${lang}/shop`} className="text-sm font-semibold text-[#b86308] hover:underline">
          {copy.back}
        </Link>
        <h1 className="mt-3 font-heading text-3xl font-bold text-[#082a2c]">{category.name[lang]}</h1>
        <p className="mt-2 mb-8 text-[#3e5254]">{category.blurb[lang]}</p>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.slug}
              lang={lang}
              product={product}
              href={`/${lang}/shop/product/${product.slug}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}