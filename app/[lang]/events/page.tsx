import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getConfig } from "@/lib/config";
import { isValidLang } from "@/lib/i18n";
import { generatePageMetadata } from "@/lib/seo";
import { SECTION_COPY } from "@/lib/section-copy";
import { EVENT_SHEET_COPY } from "@/lib/event-sheet-copy";
import { upcomingPublishedEvents, pastPublishedEvents, eventSlipClock } from "@/lib/home-events";
import type { Lang } from "@/types";
import CompetitionPromoCard from "@/components/CompetitionPromoCard";
import { listFeaturedCompetitions } from "@/lib/competitions";
import EventSessionCard from "@/components/EventSessionCard";

const PAGE: Record<
  Lang,
  { recent: string; latestEvent: string; latestMatch: string; past: string }
> = {
  "zh-hk": {
    recent: "近期活動",
    latestEvent: "最新活動",
    latestMatch: "最新比賽",
    past: "已舉行",
  },
  "zh-cn": {
    recent: "近期活动",
    latestEvent: "最新活动",
    latestMatch: "最新比赛",
    past: "已举行",
  },
  en: {
    recent: "Coming up",
    latestEvent: "Latest events",
    latestMatch: "Latest matches",
    past: "Past",
  },
};

function SectionIcon({ name }: { name: "recent" | "latest" | "match" | "past" }) {
  const common = "h-6 w-6 text-[#f7931e]";
  switch (name) {
    case "recent":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
        </svg>
      );
    case "latest":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M12 3v18M5 8l7-4 7 4M5 16l7 4 7-4" />
        </svg>
      );
    case "match":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4v16M4 12h16" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v5l3 2" />
        </svg>
      );
  }
}

export async function generateMetadata({ params }: { params: { lang: string } }): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const title = {
    "zh-hk": "活動 | BNC 籃球聯賽",
    "zh-cn": "活动 | BNC 篮球联赛",
    en: "Events | BNC Basketball League",
  };
  const description = {
    "zh-hk": "BNC 籃球聯賽活動報名與資訊。",
    "zh-cn": "BNC 篮球联赛活动报名与资讯。",
    en: "BNC Basketball League events and registration.",
  };
  return generatePageMetadata(params.lang, getConfig(), { title, description }, "/events");
}

export default async function EventsPage({ params }: { params: { lang: string } }) {
  if (!isValidLang(params.lang)) notFound();
  const lang: Lang = params.lang;
  const copy = SECTION_COPY[lang];
  const sheet = EVENT_SHEET_COPY[lang];
  const labels = PAGE[lang];
  const upcoming = upcomingPublishedEvents();
  const past = pastPublishedEvents();
  const recent = upcoming.slice(0, 4);
  const later = upcoming.slice(4);
  const competitions = listFeaturedCompetitions();

  return (
    <div className="min-h-[100dvh] bg-[#f0f4f4]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <h1 className="font-heading text-3xl font-bold text-[#082a2c]">{copy.events}</h1>

        {competitions.length > 0 ? (
          <section className="mt-6 space-y-4" aria-label={labels.latestMatch}>
            <div className="flex items-center gap-2">
              <SectionIcon name="match" />
              <h2 className="font-heading text-xl font-bold text-[#082a2c]">{labels.latestMatch}</h2>
            </div>
            {competitions.map((competition) => (
              <CompetitionPromoCard key={competition.slug} lang={lang} competition={competition} />
            ))}
          </section>
        ) : null}

        <section className="mt-8" aria-label={labels.recent}>
          <div className="flex items-center gap-2">
            <SectionIcon name="recent" />
            <h2 className="font-heading text-xl font-bold text-[#082a2c]">{labels.recent}</h2>
          </div>
          {recent.length === 0 ? (
            <p className="mt-4 rounded-lg border border-[#d9e4e4] bg-white p-4 text-[#3e5254]">{sheet.empty}</p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {recent.map((event) => (
                <EventSessionCard key={event.slug} lang={lang} event={event} mode="list" />
              ))}
            </div>
          )}
        </section>

        {later.length > 0 ? (
          <section className="mt-10" aria-label={labels.latestEvent}>
            <div className="flex items-center gap-2">
              <SectionIcon name="latest" />
              <h2 className="font-heading text-xl font-bold text-[#082a2c]">{labels.latestEvent}</h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {later.map((event) => (
                <EventSessionCard key={event.slug} lang={lang} event={event} mode="list" />
              ))}
            </div>
          </section>
        ) : null}

        {past.length > 0 ? (
          <section className="mt-10" aria-label={labels.past}>
            <div className="flex items-center gap-2">
              <SectionIcon name="past" />
              <h2 className="font-heading text-xl font-bold text-[#082a2c]">{labels.past}</h2>
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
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
          </section>
        ) : null}
      </div>
    </div>
  );
}
