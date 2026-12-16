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

const TERMS_LABEL: Record<Lang, string> = {
  'zh-hk': '商城條款',
  'zh-cn': '商城条款',
  en: 'Shop terms',
};

const EMPTY_SHELF: Record<Lang, string> = {
  'zh-hk': '暫無上架商品',
  'zh-cn': '暂无上架商品',
  en: 'No products listed',
};

function OfferCard({
  lang,
  product,
  href,
  priority = false,
}: {
  lang: Lang;
  product: ShopProduct;
  href: string;
  priority?: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex h-full flex-col rounded-lg border border-[#d9e4e4] bg-white p-4 text-[#082a2c] hover:border-[#f7931e]"
    >
      <p className="text-xs font-semibold text-[#082a2c]">
        {lang === 'en' ? 'Offer' : lang === 'zh-cn' ? '优惠' : '優惠'}
      </p>
      {product.image ? (
        <div className="relative mt-3 aspect-square w-full overflow-hidden rounded-lg bg-[#f0f4f4]">
          <Image
            src={product.image}
            alt={product.name[lang]}
            fill
            priority={priority}
            className="object-cover"
            sizes="(min-width:1024px) 30vw, 100vw"
          />
        </div>
      ) : null}
      <h2 className="mt-2 font-heading text-xl font-bold leading-snug text-balance">{product.name[lang]}</h2>
      <p className="mt-2 text-sm text-[#3e5254]">{product.summary[lang]}</p>
      <p className="mt-auto pt-3 text-sm">
        <span className="text-[#3e5254] line-through">{formatHkd(product.compareAtHkd ?? 0)}</span>
        <span className="ml-3 font-heading text-2xl font-bold text-[#082a2c]">{formatHkd(product.samplePriceHkd)}</span>
      </p>
    </Link>
  );
}

function ProductCard({
  lang,
  product,
  href,
  priority = false,
}: {
  lang: Lang;
  product: ShopProduct;
  href: string;
  priority?: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex h-full flex-col rounded-lg border border-[#d9e4e4] bg-white p-4 text-[#082a2c] hover:border-[#f7931e]"
    >
      {product.image ? (
        <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-lg bg-[#f0f4f4]">
          <Image
            src={product.image}
            alt={product.name[lang]}
            fill
            priority={priority}
            className="object-cover"
            sizes="(min-width:1024px) 30vw, 100vw"
          />
        </div>
      ) : null}
      {product.sku ? <p className="text-xs text-[#3e5254]">{product.sku}</p> : null}
      <h2 className="mt-1 font-semibold leading-snug text-balance">{product.name[lang]}</h2>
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
  const products = [...publicShopProducts()].sort(
    (a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image))
  );

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-bold text-balance text-[#082a2c]">{copy.shop}</h1>
          <Link
            href={`/${lang}/shop/cart`}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-[#082a2c] underline"
          >
            {copy.cart}
          </Link>
        </div>
        <Link
          href={`/${lang}/shop/terms`}
          className="mb-3 inline-flex min-h-11 items-center rounded-lg bg-[#f7931e] px-3 text-sm font-semibold text-[#082a2c]"
        >
          {TERMS_LABEL[lang]}
        </Link>
        <div className="mb-3 flex flex-wrap gap-2">
          <span
            aria-current="page"
            className="inline-flex min-h-11 items-center rounded-lg border border-[#f7931e] bg-white px-3 text-sm font-semibold text-[#082a2c]"
          >
            {copy.allCategories}
          </span>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/${lang}/shop/${category.id}`}
              className="inline-flex min-h-11 items-center rounded-lg border border-[#d9e4e4] bg-white px-3 text-sm text-[#082a2c] hover:border-[#f7931e]"
            >
              {category.name[lang]}
            </Link>
          ))}
        </div>
        {products.length === 0 ? (
          <p className="rounded-lg border border-[#d9e4e4] bg-white px-4 py-6 text-[#082a2c]">{EMPTY_SHELF[lang]}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            {products.map((product, index) =>
              product.limitOnce ? (
                <OfferCard
                  key={product.slug}
                  lang={lang}
                  product={product}
                  href={`/${lang}/shop/product/${product.slug}`}
                  priority={index === 0 && Boolean(product.image)}
                />
              ) : (
                <ProductCard
                  key={product.slug}
                  lang={lang}
                  product={product}
                  href={`/${lang}/shop/product/${product.slug}`}
                  priority={index === 0 && Boolean(product.image)}
                />
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}