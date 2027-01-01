import Link from "next/link";
import type { LeagueEvent } from "@/lib/events-catalog";
import { eventSlipClock, eventSlipStatus, upcomingPublishedEvents } from "@/lib/home-events";
import { listFeaturedCompetitions, competitionDetailPath } from "@/lib/competitions";
import { publicPriceLabel } from "@/lib/shop-catalog";
import { livePublicShopProducts } from "@/lib/shop-listed";
import HomeFunctionGrid from "@/components/HomeFunctionGrid";
import CatalogRail from "@/components/CatalogRail";
import type { Lang } from "@/types";

const COURT = "/uploads/hero-bg.webp";

const COPY: Record<
  Lang,
  {
    open: string;
    closed: string;
    all: string;
    empty: string;
    search: string;
    searchLabel: string;
    none: string;
    heroFallback: string;
    heroSub: string;
    events: string;
    eventsSub: string;
    competitions: string;
    competitionsSub: string;
    shop: string;
    shopSub: string;
  }
> = {
  "zh-hk": {
    open: "立即報名",
    closed: "查看活動",
    all: "全部 >",
    empty: "暫時未有新活動",
    search: "球賽、活動或地點",
    searchLabel: "搜尋",
    none: "沒有相符場次",
    heroFallback: "約埋老友打波",
    heroSub: "報名・賽程・商城一手辦",
    events: "活動",
    eventsSub: "近期可報名",
    competitions: "賽事",
    competitionsSub: "進行中",
    shop: "商城",
    shopSub: "球衣與護具",
  },
  "zh-cn": {
    open: "立即报名",
    closed: "查看活动",
    all: "全部 >",
    empty: "暂时未有新活动",
    search: "球赛、活动或地点",
    searchLabel: "搜索",
    none: "没有相符场次",
    heroFallback: "约上老友打球",
    heroSub: "报名・赛程・商城一手办",
    events: "活动",
    eventsSub: "近期可报名",
    competitions: "赛事",
    competitionsSub: "进行中",
    shop: "商城",
    shopSub: "球衣与护具",
  },
  en: {
    open: "Register",
    closed: "View",
    all: "All >",
    empty: "No upcoming events",
    search: "Game, event or place",
    searchLabel: "Search",
    none: "No matching session",
    heroFallback: "Play with your crew",
    heroSub: "Events · fixtures · shop",
    events: "Events",
    eventsSub: "Open for signup",
    competitions: "Competitions",
    competitionsSub: "Live",
    shop: "Shop",
    shopSub: "Kits & gear",
  },
};

function haystack(event: LeagueEvent, lang: Lang) {
  const clock = eventSlipClock(event.startsAt);
  return [event.title[lang], event.location[lang], event.feeNote[lang], clock.date, clock.time]
    .join(" ")
    .toLowerCase();
}

/** App 殼首頁：搜尋 → Hero → 圓鍵 → 一層一類目橫滑（露 3 卡） */
export default async function HomeUpcoming({ lang, query = "" }: { lang: Lang; query?: string }) {
  const copy = COPY[lang];
  const needle = query.trim().toLowerCase();
  const upcoming = upcomingPublishedEvents();
  const featured = upcoming[0] ?? null;
  const filtered = needle
    ? upcoming.filter((event) => haystack(event, lang).includes(needle))
    : upcoming;
  const eventRow = (needle ? filtered : upcoming).slice(0, 8);
  const metas = await Promise.all(
    [featured, ...eventRow]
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

  const competitions = listFeaturedCompetitions().slice(0, 8);
  const products = livePublicShopProducts().slice(0, 8);

  return (
    <section className="mx-auto max-w-7xl px-3 pb-2 pt-3 sm:px-6">
      <form action={`/${lang}`} method="get" className="bnc-search" role="search">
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
          className="bnc-search-input"
        />
        <button type="submit" className="bnc-search-go">
          {copy.searchLabel}
        </button>
      </form>

      <section className="bnc-hero" aria-labelledby="bnc-hero-title">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bnc-hero-bg" src={COURT} alt="" width={1200} height={700} />
        <div className="bnc-hero-veil" aria-hidden />
        <div className="bnc-hero-copy">
          <h1 id="bnc-hero-title" className="bnc-hero-title">
            {featured ? featured.title[lang] : copy.heroFallback}
          </h1>
          <p className="bnc-hero-sub">
            {featured
              ? `${eventSlipClock(featured.startsAt).date} · ${featured.location[lang]}`
              : copy.heroSub}
          </p>
          <Link href={featuredHref} className="bnc-hero-cta">
            {actionLabel}
          </Link>
        </div>
      </section>

      <HomeFunctionGrid lang={lang} query={query} />

      <div className="bnc-rails">
        <CatalogRail
          label={copy.events}
          subtitle={copy.eventsSub}
          href={`/${lang}/events`}
          color="#f7931e"
          allLabel={copy.all}
          items={eventRow.map((event) => {
            const clock = eventSlipClock(event.startsAt);
            return {
              id: event.slug,
              title: event.title[lang],
              meta: `${clock.date} ${clock.time}`,
              price: event.feeNote[lang],
              href: `/${lang}/events/${event.slug}`,
              image: COURT,
            };
          })}
        />
        {needle ? (
          eventRow.length === 0 ? <p className="px-1 text-sm text-[#082a2c]">{copy.none}</p> : null
        ) : (
          <>
            <CatalogRail
              label={copy.competitions}
              subtitle={copy.competitionsSub}
              href={`/${lang}/competitions`}
              color="#082a2c"
              allLabel={copy.all}
              items={competitions.map((c) => ({
                id: c.slug,
                title: c.title[lang],
                meta: c.dateRange[lang],
                href: competitionDetailPath(c.slug, lang),
                image: COURT,
              }))}
            />
            <CatalogRail
              label={copy.shop}
              subtitle={copy.shopSub}
              href={`/${lang}/shop`}
              color="#f7931e"
              allLabel={copy.all}
              items={products.map((p) => ({
                id: p.slug,
                title: p.name[lang],
                price: publicPriceLabel(lang),
                href: `/${lang}/shop/product/${p.slug}`,
                image: p.image || COURT,
              }))}
            />
          </>
        )}
      </div>
    </section>
  );
}
