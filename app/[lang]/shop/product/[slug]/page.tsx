import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import { SECTION_COPY } from '@/lib/section-copy';
import { SHOP_SECTION_PUBLIC } from '@/lib/public-catalog';
import { getCategory, getProduct } from '@/lib/shop-catalog';
import { liveProductListed } from '@/lib/shop-listed';
import type { Lang } from '@/types';
import AddToCartForm from '@/components/AddToCartForm';

export async function generateMetadata({
  params,
}: {
  params: { lang: string; slug: string };
}): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const product = getProduct(params.slug);
  if (!product || !liveProductListed(product.slug)) return {};
  return generatePageMetadata(params.lang, getConfig(), {
    title: product.name,
    description: product.summary,
  }, `/shop/product/${product.slug}`);
}

export default function ProductPage({ params }: { params: { lang: string; slug: string } }) {
  if (!isValidLang(params.lang)) notFound();
  if (!SHOP_SECTION_PUBLIC) notFound();
  const product = getProduct(params.slug);
  if (!product || !liveProductListed(product.slug)) notFound();
  const lang: Lang = params.lang;
  const copy = SECTION_COPY[lang];
  const category = getCategory(product.category);

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-4 sm:px-6 md:grid-cols-2 lg:px-8">
        <div>
          <div className="flex flex-wrap items-center gap-x-4">
            <Link
              href={`/${lang}/shop/${product.category}`}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-[#082a2c] underline"
            >
              {category?.name[lang]}
            </Link>
            <Link
              href={`/${lang}/shop/terms`}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-[#082a2c] underline"
            >
              {lang === 'en' ? 'Shop terms' : lang === 'zh-cn' ? '商城条款' : '商城條款'}
            </Link>
          </div>
          <div className="mt-2">
            {product.image ? (
              <div className="relative mx-auto aspect-square w-full max-w-[16rem] overflow-hidden rounded-lg border border-[#d9e4e4] bg-white md:max-w-none">
                <Image
                  src={product.image}
                  alt={product.name[lang]}
                  fill
                  priority
                  className="object-cover"
                  sizes="(min-width:768px) 480px, 100vw"
                />
              </div>
            ) : (
              <div className="rounded-lg border border-[#d9e4e4] bg-white p-8 text-[#3e5254]">
                {product.name[lang]}
              </div>
            )}
          </div>
        </div>
        <div>
          {product.sku ? <p className="text-sm text-[#3e5254]">{product.sku}</p> : null}
          <h1 className="font-heading text-2xl font-bold text-balance text-[#082a2c]">{product.name[lang]}</h1>
          <p className="mt-2 text-[#3e5254]">{product.summary[lang]}</p>
          <div className="mt-4">
            <AddToCartForm lang={lang} product={product} />
          </div>
          <Link
            href={`/${lang}/shop/cart`}
            className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-[#082a2c] underline"
          >
            {copy.cart}
          </Link>
        </div>
      </div>
    </div>
  );
}