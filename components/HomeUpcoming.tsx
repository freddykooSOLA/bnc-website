import Link from "next/link";
import type { LeagueEvent } from "@/lib/events-catalog";
import { eventSlipClock, eventSlipStatus, upcomingPublishedEvents } from "@/lib/home-events";
import type { Lang } from "@/types";

const COPY: Record<
  Lang,
  {
    open: string;
    closed: string;
    upcoming: string;
    all: string;
    empty: string;
  }
> = {
  "zh-hk": {
    open: "立即報名",
    closed: "查看活動",
    upcoming: "即將舉行",
    all: "全部活動",
    empty: "暫時未有新活動",
  },
  "zh-cn": {
    open: "立即报名",
    closed: "查看活动",
    upcoming: "即将举行",
    all: "全部活动",
    empty: "暂时未有新活动",
  },
  en: {
    open: "Register",
    closed: "View",
    upcoming: "Coming up",
    all: "All sessions",
    empty: "No upcoming sessions",
  },
};

function SlipFace({
  lang,
  event,
  open,
  capacity,
  hero,
}: {
  lang: Lang;
  event: LeagueEvent;
  open: boolean;
  capacity: string | null;
  hero: boolean;
}) {
  const copy = COPY[lang];
  const clock = eventSlipClock(event.startsAt);
  const title = event.title[lang];
  return (
    <>
      <div className="border-l-4 border-[#e8a87c] pl-3">
        <p className={`font-heading font-bold leading-none ${hero ? "text-5xl" : "text-3xl"}`}>
          {clock.date}
        </p>
        <p className="mt-2 text-sm text-[#3e5254]">{clock.time}</p>
      </div>
      <div className={`min-w-0 ${hero ? "mt-4 xl:mt-0" : "mt-3"}`}>
        {hero ? (
          <h1 className="font-heading text-2xl font-bold leading-tight xl:text-3xl">{title}</h1>
        ) : (
          <p className="font-heading text-base font-bold leading-snug">{title}</p>
        )}
        <p className="mt-2 text-sm text-[#3e5254]">{event.location[lang]}</p>
        <p className="mt-1 text-sm">{event.feeNote[lang]}</p>
        {capacity ? <p className="mt-1 text-sm text-[#3e5254]">{capacity}</p> : null}
      </div>
      {hero ? (
        <span className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#f7931e] px-5 font-semibold text-[#082a2c] xl:mt-0">
          {open ? copy.open : copy.closed}
        </span>
      ) : null}
    </>
  );
}

export default async function HomeUpcoming({ lang }: { lang: Lang }) {
  const copy = COPY[lang];
  const upcoming = upcomingPublishedEvents();
  const hero = upcoming[0] ?? null;
  const rest = upcoming.slice(1);
  const shown = rest.slice(0, 4);
  const showAll = rest.length > 4;
  const metas = await Promise.all(
    [hero, ...shown].filter((event): event is LeagueEvent => event != null).map(async (event) => ({
      slug: event.slug,
      ...(await eventSlipStatus(event, lang)),
    }))
  );
  const metaBySlug = new Map(metas.map((meta) => [meta.slug, meta]));

  return (
    <section className="mx-auto max-w-7xl px-4 pb-2 pt-4 sm:px-6">
      {hero ? (
        <Link
          href={`/${lang}/events/${hero.slug}`}
          className="block rounded-lg border border-[#d9e4e4] bg-white p-4 text-[#082a2c] hover:border-[#f7931e] xl:grid xl:grid-cols-[8.5rem_minmax(0,1fr)_auto] xl:items-center xl:gap-6 xl:p-5"
        >
          <SlipFace
            lang={lang}
            event={hero}
            open={metaBySlug.get(hero.slug)?.open ?? false}
            capacity={metaBySlug.get(hero.slug)?.capacity ?? null}
            hero
          />
        </Link>
      ) : (
        <Link
          href={`/${lang}/events`}
          className="block rounded-lg border border-[#d9e4e4] bg-white p-4 text-[#082a2c] hover:border-[#f7931e] xl:flex xl:items-center xl:justify-between xl:gap-6 xl:p-5"
        >
          <h1 className="font-heading text-2xl font-bold">{copy.empty}</h1>
          <span className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#f7931e] px-5 font-semibold text-[#082a2c] xl:mt-0">
            {copy.all}
          </span>
        </Link>
      )}

      {shown.length > 0 ? (
        <div className="mt-8">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="font-heading text-xl font-bold">{copy.upcoming}</h2>
            {showAll ? (
              <Link href={`/${lang}/events`} className="shrink-0 text-sm font-semibold text-[#b86308] hover:underline">
                {copy.all}
              </Link>
            ) : null}
          </div>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-3 min-[1200px]:grid-cols-4">
            {shown.map((event) => (
              <li key={event.slug} className="min-w-0">
                <Link
                  href={`/${lang}/events/${event.slug}`}
                  className="flex h-full flex-col rounded-lg border border-[#d9e4e4] bg-white p-3 text-[#082a2c] hover:border-[#f7931e]"
                >
                  <SlipFace
                    lang={lang}
                    event={event}
                    open={metaBySlug.get(event.slug)?.open ?? false}
                    capacity={metaBySlug.get(event.slug)?.capacity ?? null}
                    hero={false}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
