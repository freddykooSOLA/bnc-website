import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import { SECTION_COPY } from '@/lib/section-copy';
import { SHOP_SECTION_PUBLIC } from '@/lib/public-catalog';
import { formatHkd, getCategory, getProduct } from '@/lib/shop-catalog';
import type { Lang } from '@/types';
import AddToCartForm from '@/components/AddToCartForm';

export async function generateMetadata({
  params,
}: {
  params: { lang: string; slug: string };
}): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const product = getProduct(params.slug);
  if (!product?.listed) return {};
  return generatePageMetadata(params.lang, getConfig(), {
    title: product.name,
    description: product.summary,
  }, `/shop/product/${product.slug}`);
}

export default function ProductPage({ params }: { params: { lang: string; slug: string } }) {
  if (!isValidLang(params.lang)) notFound();
  if (!SHOP_SECTION_PUBLIC) notFound();
  const product = getProduct(params.slug);
  if (!product?.listed) notFound();
  const lang: Lang = params.lang;
  const copy = SECTION_COPY[lang];
  const category = getCategory(product.category);

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:px-8">
        <div>
          <Link href={`/${lang}/shop/${product.category}`} className="text-sm font-semibold text-[#b86308] hover:underline">
            {category?.name[lang]}
          </Link>
          <div className="mt-4">
            {product.image ? (
              <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-[#d9e4e4] bg-white">
                <Image src={product.image} alt="" fill className="object-cover" sizes="(max-width:768px) 100vw, 480px" />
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
          <h1 className="font-heading text-3xl font-bold text-[#082a2c]">{product.name[lang]}</h1>
          <p className="mt-3 text-[#3e5254]">{product.summary[lang]}</p>
          {product.priceConfirmed && product.compareAtHkd ? (
            <p className="mt-6 text-sm">
              <span className="text-[#3e5254] line-through">{formatHkd(product.compareAtHkd)}</span>
              <span className="ml-3 font-heading text-2xl font-bold text-[#082a2c]">
                {formatHkd(product.samplePriceHkd)}
              </span>
            </p>
          ) : product.priceConfirmed ? (
            <p className="mt-6 font-heading text-2xl font-bold text-[#082a2c]">{formatHkd(product.samplePriceHkd)}</p>
          ) : null}
          <div className="mt-6">
            <AddToCartForm lang={lang} product={product} />
          </div>
          <Link href={`/${lang}/shop/cart`} className="mt-4 inline-block text-sm font-semibold text-[#b86308] hover:underline">
            {copy.cart}
          </Link>
        </div>
      </div>
    </div>
  );
}