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
  publicShopCategories,
  publicShopProducts,
  type ShopProduct,
} from '@/lib/shop-catalog';
import type { Lang } from '@/types';

export async function generateMetadata({ params }: { params: { lang: string } }): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const title = {
    'zh-hk': '商城 | BNC 籃球聯賽',
    'zh-cn': '商城 | BNC 篮球联赛',
    en: 'Shop | BNC Basketball League',
  };
  const description = {
    'zh-hk': 'BNC 商城：復康用品與會員優惠。',
    'zh-cn': 'BNC 商城：复康用品与会员优惠。',
    en: 'BNC shop: recovery gear and member offers.',
  };
  return generatePageMetadata(params.lang, getConfig(), { title, description }, '/shop');
}

function OfferCard({ lang, product, href }: { lang: Lang; product: ShopProduct; href: string }) {
  return (
    <Link
      href={href}
      className="block rounded-lg border border-[#d9e4e4] bg-white p-5 text-[#082a2c] hover:border-[#f7931e]"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-[#b86308]">
        {lang === 'en' ? 'Offer' : lang === 'zh-cn' ? '优惠' : '優惠'}
      </p>
      <h2 className="mt-2 font-heading text-xl font-bold leading-snug">{product.name[lang]}</h2>
      <p className="mt-3 text-sm text-[#3e5254]">{product.summary[lang]}</p>
      <p className="mt-4 text-sm">
        <span className="text-[#3e5254] line-through">{formatHkd(product.compareAtHkd ?? 0)}</span>
        <span className="ml-3 font-heading text-2xl font-bold">{formatHkd(product.samplePriceHkd)}</span>
      </p>
    </Link>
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
      <p className="mt-auto pt-3 font-heading text-lg font-bold">{formatHkd(product.samplePriceHkd)}</p>
    </Link>
  );
}

export default function ShopPage({ params }: { params: { lang: string } }) {
  if (!isValidLang(params.lang)) notFound();
  if (!SHOP_SECTION_PUBLIC) notFound();
  const lang: Lang = params.lang;
  const copy = SECTION_COPY[lang];
  const categories = publicShopCategories();
  const products = publicShopProducts();
  const offer = products.find((item) => item.limitOnce);
  const gear = products.filter((item) => !item.limitOnce);

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h1 className="font-heading text-3xl font-bold text-[#082a2c]">{copy.shop}</h1>
          <Link href={`/${lang}/shop/cart`} className="text-sm font-semibold text-[#b86308] hover:underline">
            {copy.cart}
          </Link>
        </div>
        <div className="mb-8 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[#f7931e] px-3 py-1.5 text-sm font-semibold text-[#082a2c]">{copy.allCategories}</span>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/${lang}/shop/${category.id}`}
              className="rounded-lg border border-[#d9e4e4] bg-white px-3 py-1.5 text-sm text-[#082a2c] hover:border-[#f7931e]"
            >
              {category.name[lang]}
            </Link>
          ))}
        </div>
        <div className="space-y-6">
          {offer ? (
            <OfferCard lang={lang} product={offer} href={`/${lang}/shop/product/${offer.slug}`} />
          ) : null}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {gear.map((product) => (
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
    </div>
  );
}