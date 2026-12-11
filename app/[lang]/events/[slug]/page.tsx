import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import { getEvent } from '@/lib/events-catalog';
import { SECTION_COPY } from '@/lib/section-copy';
import type { Lang } from '@/types';
import EventSessionCard from '@/components/EventSessionCard';

export async function generateMetadata({
  params,
}: {
  params: { lang: string; slug: string };
}): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const event = getEvent(params.slug);
  if (!event) return {};
  return generatePageMetadata(params.lang, getConfig(), {
    title: event.title,
    description: event.summary,
  }, `/events/${event.slug}`);
}

export default async function EventDetailPage({ params }: { params: { lang: string; slug: string } }) {
  if (!isValidLang(params.lang)) notFound();
  const event = getEvent(params.slug);
  if (!event || !event.published) notFound();
  const lang: Lang = params.lang;
  const copy = SECTION_COPY[lang];

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <Link href={`/${lang}/events`} className="text-sm font-semibold text-[#b86308] hover:underline">
          {copy.back}
        </Link>
        <EventSessionCard lang={lang} event={event} mode="detail" />
      </div>
    </div>
  );
}