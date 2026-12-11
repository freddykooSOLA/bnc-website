import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import { SECTION_COPY } from '@/lib/section-copy';
import { EVENT_SHEET_COPY } from '@/lib/event-sheet-copy';
import { upcomingPublishedEvents, pastPublishedEvents, eventSlipClock } from '@/lib/home-events';
import type { Lang } from '@/types';
import CompetitionPromoCard from '@/components/CompetitionPromoCard';
import { listFeaturedCompetitions } from '@/lib/competitions';
import EventSessionCard from '@/components/EventSessionCard';

export async function generateMetadata({ params }: { params: { lang: string } }): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const title = {
    'zh-hk': '活動 | BNC 籃球聯賽',
    'zh-cn': '活动 | BNC 篮球联赛',
    en: 'Events | BNC Basketball League',
  };
  const description = {
    'zh-hk': 'BNC 籃球聯賽活動報名與資訊。',
    'zh-cn': 'BNC 篮球联赛活动报名与资讯。',
    en: 'BNC Basketball League events and registration.',
  };
  return generatePageMetadata(params.lang, getConfig(), { title, description }, '/events');
}

export default async function EventsPage({ params }: { params: { lang: string } }) {
  if (!isValidLang(params.lang)) notFound();
  const lang: Lang = params.lang;
  const copy = SECTION_COPY[lang];
  const sheet = EVENT_SHEET_COPY[lang];
  const upcoming = upcomingPublishedEvents();
  const past = pastPublishedEvents();

  return (
    <div className="bg-[#f0f4f4]">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-bold text-[#082a2c]">{copy.events}</h1>
        <div className="mb-8 mt-6 space-y-4">
          {listFeaturedCompetitions().map((competition) => (
            <CompetitionPromoCard key={competition.slug} lang={lang} competition={competition} />
          ))}
        </div>
        <h2 className="font-heading text-xl font-bold text-[#082a2c]">{sheet.upcoming}</h2>
        {upcoming.length === 0 ? (
          <p className="mt-4 rounded-lg border border-[#d9e4e4] bg-white p-4 text-[#3e5254]">{sheet.empty}</p>
        ) : (
          <div className="mt-4 space-y-6">
            {upcoming.map((event) => (
              <EventSessionCard key={event.slug} lang={lang} event={event} mode="list" />
            ))}
          </div>
        )}
        {past.length > 0 && (
          <div className="mt-10">
            <h2 className="font-heading text-xl font-bold text-[#082a2c]">{sheet.past}</h2>
            <ul className="mt-4 space-y-2">
              {past.map((event) => {
                const clock = eventSlipClock(event.startsAt);
                return (
                  <li key={event.slug}>
                    <Link
                      href={`/${lang}/events/${event.slug}`}
                      className="block rounded-lg border border-[#d9e4e4] bg-white px-4 py-3 text-sm text-[#082a2c] hover:border-[#f7931e]"
                    >
                      <span className="font-semibold">{clock.date}</span>
                      <span className="mx-2 text-[#3e5254]">·</span>
                      <span>{event.title[lang]}</span>
                      <span className="mx-2 text-[#3e5254]">·</span>
                      <span className="text-[#3e5254]">{event.location[lang]}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}