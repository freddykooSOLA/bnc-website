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
    upcoming: string;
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
    upcoming: "其他場次",
    all: "全部活動",
    empty: "暫時未有新活動",
    search: "球賽或地點",
    searchLabel: "搜尋",
    none: "沒有相符場次",
  },
  "zh-cn": {
    open: "立即报名",
    closed: "查看活动",
    upcoming: "其他场次",
    all: "全部活动",
    empty: "暂时未有新活动",
    search: "球赛或地点",
    searchLabel: "搜索",
    none: "没有相符场次",
  },
  en: {
    open: "Register",
    closed: "View",
    upcoming: "Other sessions",
    all: "All sessions",
    empty: "No upcoming sessions",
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

export default async function HomeUpcoming({ lang, query = "" }: { lang: Lang; query?: string }) {
  const copy = COPY[lang];
  const needle = query.trim().toLowerCase();
  const upcoming = upcomingPublishedEvents();
  const featured =
    upcoming.find((event) => event.slug === "peikang-run-2026-12-13") ?? upcoming[0] ?? null;
  const restAll = featured ? upcoming.filter((event) => event.slug !== featured.slug) : [];
  const rest = needle ? restAll.filter((event) => haystack(event, lang).includes(needle)) : restAll;
  const metas = await Promise.all(
    [featured, ...rest].filter((event): event is LeagueEvent => event != null).map(async (event) => ({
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
      <form action={`/${lang}`} method="get" className="flex items-center gap-2" role="search">
        {featured ? (
          <Link
            href={featuredHref}
            title={featured.location[lang]}
            className="flex h-11 w-[5em] shrink-0 items-center overflow-hidden text-xs font-medium leading-4 text-[#082a2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e] xl:w-auto xl:max-w-[12rem] xl:text-sm"
          >
            <span className="line-clamp-2 w-full xl:truncate">{featured.location[lang]}</span>
          </Link>
        ) : null}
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
        <button type="submit" className="sr-only">
          {copy.searchLabel}
        </button>
        <Link
          href={featuredHref}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-[#f7931e] px-3 text-sm font-semibold text-[#082a2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082a2c]"
        >
          {actionLabel}
        </Link>
      </form>

      <div className="mt-3 flex flex-col gap-4 xl:grid xl:grid-cols-2 xl:items-start xl:gap-x-6 xl:gap-y-4">
        <div className="xl:col-start-1 xl:row-start-1">
          {featured ? (
            <Link
              href={featuredHref}
              className="block overflow-hidden rounded-2xl bg-[#082a2c] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
            >
              <span className="relative block h-24 w-full xl:h-56">
                <Image
                  src={COURT}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1280px) 640px, 100vw"
                  className="object-cover object-[center_42%]"
                />
              </span>
              <span className="block px-4 pb-4 pt-4">
                <span className="flex items-end justify-between gap-3">
                  <span className="font-heading text-5xl font-semibold leading-none tabular-nums">
                    {eventSlipClock(featured.startsAt).date}
                  </span>
                  <span className="pb-1 text-sm tabular-nums">{eventSlipClock(featured.startsAt).time}</span>
                </span>
                <h1 className="mt-3 font-heading text-xl font-semibold leading-snug xl:text-2xl">
                  {featured.title[lang]}
                </h1>
                <span className="mt-2 block text-sm">{featured.location[lang]}</span>
                <span className="mt-1 block text-sm text-white/80">{featured.feeNote[lang]}</span>
                {metaBySlug.get(featured.slug)?.capacity ? (
                  <span className="mt-1 block text-sm text-white/80">
                    {metaBySlug.get(featured.slug)?.capacity}
                  </span>
                ) : null}
              </span>
            </Link>
          ) : (
            <Link
              href={`/${lang}/events`}
              className="block rounded-2xl bg-[#082a2c] p-4 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
            >
              <h1 className="font-heading text-2xl font-semibold">{copy.empty}</h1>
            </Link>
          )}
        </div>

        <div className="flex flex-col gap-4 xl:col-span-2 xl:row-start-2">
          <HomeFunctionGrid lang={lang} query={query} />
          {featured ? (
            <Link
              href={featuredHref}
              aria-label={featured.title[lang]}
              className="relative block h-16 overflow-hidden rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
            >
              <Image
                src={COURT}
                alt=""
                fill
                sizes="(min-width: 1280px) 1200px, 100vw"
                className="object-cover object-[center_30%]"
              />
            </Link>
          ) : null}
        </div>

        <div className="xl:col-start-2 xl:row-start-1">
          <h2 className="font-heading text-xl font-semibold text-[#082a2c]">{copy.upcoming}</h2>
          {rest.length > 0 ? (
            <ul className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-1">
              {rest.map((event, index) => {
                const clock = eventSlipClock(event.startsAt);
                return (
                  <li key={event.slug} className="min-w-0">
                    <Link
                      href={`/${lang}/events/${event.slug}`}
                      className="block overflow-hidden rounded-xl bg-[#ffffff] text-[#082a2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                    >
                      <span className="relative block h-20 w-full">
                        <Image
                          src={COURT}
                          alt=""
                          fill
                          sizes="(min-width: 1280px) 320px, 50vw"
                          className="object-cover"
                          style={{ objectPosition: index % 2 === 0 ? "22% 36%" : "92% 70%" }}
                        />
                      </span>
                      <span className="block px-3 pb-3 pt-2">
                        <span className="block font-heading text-2xl font-semibold leading-none tabular-nums">
                          {clock.date}
                        </span>
                        <span className="mt-2 block text-sm leading-snug">{event.location[lang]}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-[#082a2c]">
              {needle ? (
                copy.none
              ) : (
                <Link href={`/${lang}/events`} className="font-medium underline">
                  {copy.all}
                </Link>
              )}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
