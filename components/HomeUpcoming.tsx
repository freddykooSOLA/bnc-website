import Image from "next/image";
import Link from "next/link";
import type { LeagueEvent } from "@/lib/events-catalog";
import { eventSlipClock, eventSlipStatus, upcomingPublishedEvents } from "@/lib/home-events";
import HomeFunctionGrid from "@/components/HomeFunctionGrid";
import type { Lang } from "@/types";

const COURT = "/uploads/hero-bg.webp";

const COPY: Record<
  Lang,
  {
    open: string;
    closed: string;
    events: string;
    all: string;
    empty: string;
    search: string;
    searchLabel: string;
    none: string;
  }
> = {
  "zh-hk": {
    open: "立即報名",
    closed: "查看活動",
    events: "活動",
    all: "全部活動",
    empty: "暫時未有新活動",
    search: "球賽或地點",
    searchLabel: "搜尋",
    none: "沒有相符場次",
  },
  "zh-cn": {
    open: "立即报名",
    closed: "查看活动",
    events: "活动",
    all: "全部活动",
    empty: "暂时未有新活动",
    search: "球赛或地点",
    searchLabel: "搜索",
    none: "没有相符场次",
  },
  en: {
    open: "Register",
    closed: "View",
    events: "Events",
    all: "All events",
    empty: "No upcoming events",
    search: "Game or place",
    searchLabel: "Search",
    none: "No matching session",
  },
};

function haystack(event: LeagueEvent, lang: Lang) {
  const clock = eventSlipClock(event.startsAt);
  return [event.title[lang], event.location[lang], event.feeNote[lang], clock.date, clock.time]
    .join(" ")
    .toLowerCase();
}

/** Home: Hero first → function tiles → 4 event cards. Search sits under hero, not above. */
export default async function HomeUpcoming({ lang, query = "" }: { lang: Lang; query?: string }) {
  const copy = COPY[lang];
  const needle = query.trim().toLowerCase();
  const upcoming = upcomingPublishedEvents();
  const featured = upcoming[0] ?? null;
  const filtered = needle
    ? upcoming.filter((event) => haystack(event, lang).includes(needle))
    : upcoming;
  const row = (needle ? filtered : upcoming).slice(0, 4);
  const metas = await Promise.all(
    [featured, ...row]
      .filter((event): event is LeagueEvent => event != null)
      .map(async (event) => ({
        slug: event.slug,
        ...(await eventSlipStatus(event, lang)),
      }))
  );
  const metaBySlug = new Map(metas.map((meta) => [meta.slug, meta]));
  const featuredOpen = featured ? metaBySlug.get(featured.slug)?.open ?? false : false;
  const featuredHref = featured ? `/${lang}/events/${featured.slug}` : `/${lang}/events`;
  const actionLabel = featured ? (featuredOpen ? copy.open : copy.closed) : copy.all;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-2 pt-3 sm:px-6">
      {/* 1. Hero — first screen job */}
      <div>
        {featured ? (
          <div className="overflow-hidden rounded-2xl bg-[#082a2c] text-white">
            <Link
              href={featuredHref}
              className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
            >
              <span className="relative block h-48 w-full sm:h-56 xl:h-72">
                <Image
                  src={COURT}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1280px) 1200px, 100vw"
                  className="object-cover object-[center_42%]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#082a2c] via-[#082a2c]/35 to-transparent" />
                <span className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                  <span className="flex items-end justify-between gap-3">
                    <span className="font-heading text-5xl font-semibold leading-none tabular-nums sm:text-6xl">
                      {eventSlipClock(featured.startsAt).date}
                    </span>
                    <span className="pb-1 text-sm tabular-nums">{eventSlipClock(featured.startsAt).time}</span>
                  </span>
                  <h1 className="mt-3 font-heading text-xl font-semibold leading-snug sm:text-2xl">
                    {featured.title[lang]}
                  </h1>
                  <span className="mt-2 block text-sm text-white/90">{featured.location[lang]}</span>
                </span>
              </span>
            </Link>
            <div className="flex flex-wrap items-center gap-3 border-t border-white/10 px-4 py-3 sm:px-5">
              <span className="min-w-0 flex-1 text-sm text-white/80">{featured.feeNote[lang]}</span>
              {metaBySlug.get(featured.slug)?.capacity ? (
                <span className="text-sm text-white/70">{metaBySlug.get(featured.slug)?.capacity}</span>
              ) : null}
              <Link
                href={featuredHref}
                className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-[#f7931e] px-4 text-sm font-semibold text-[#082a2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {actionLabel}
              </Link>
            </div>
          </div>
        ) : (
          <Link
            href={`/${lang}/events`}
            className="block rounded-2xl bg-[#082a2c] p-4 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
          >
            <h1 className="font-heading text-2xl font-semibold">{copy.empty}</h1>
          </Link>
        )}
      </div>

      {/* Search under hero */}
      <form action={`/${lang}`} method="get" className="mt-3 flex items-center gap-2" role="search">
        <label className="sr-only" htmlFor="home-q">
          {copy.searchLabel}
        </label>
        <input
          id="home-q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder={copy.search}
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-lg border border-[#082a2c]/20 bg-[#ffffff] px-3 text-base text-[#082a2c] outline-none focus:border-[#f7931e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7931e]"
        />
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-[#082a2c]/20 bg-white px-3 text-sm font-medium text-[#082a2c]"
        >
          {copy.searchLabel}
        </button>
      </form>

      {/* 2. Function tiles */}
      <div className="mt-4">
        <HomeFunctionGrid lang={lang} query={query} />
      </div>

      {/* 3. Events — always 4 across on desktop, 2×2 on phone */}
      <div className="mt-5">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-heading text-xl font-semibold text-[#082a2c]">{copy.events}</h2>
          <Link href={`/${lang}/events`} className="text-sm font-medium text-[#082a2c] underline">
            {copy.all}
          </Link>
        </div>
        {row.length > 0 ? (
          <ul className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
            {row.map((event, index) => {
              const clock = eventSlipClock(event.startsAt);
              return (
                <li key={event.slug} className="min-w-0">
                  <Link
                    href={`/${lang}/events/${event.slug}`}
                    className="flex h-full flex-col overflow-hidden rounded-xl border border-[#d7e2e3] bg-[#ffffff] text-[#082a2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                  >
                    <span className="relative block aspect-[4/3] w-full">
                      <Image
                        src={COURT}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 280px, 50vw"
                        className="object-cover"
                        style={{ objectPosition: index % 2 === 0 ? "22% 36%" : "78% 60%" }}
                      />
                    </span>
                    <span className="flex flex-1 flex-col px-3 pb-3 pt-2">
                      <span className="font-heading text-2xl font-semibold leading-none tabular-nums">
                        {clock.date}
                      </span>
                      <span className="mt-2 line-clamp-2 text-sm font-medium leading-snug">
                        {event.title[lang]}
                      </span>
                      <span className="mt-1 truncate text-xs text-[#3e5254]">{event.location[lang]}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-[#082a2c]">{needle ? copy.none : copy.empty}</p>
        )}
      </div>
    </section>
  );
}
