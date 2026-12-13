import Link from "next/link";
import { getConfig } from "@/lib/config";
import type { Lang, SeasonData, YoutubeVideo } from "@/types";

type SeasonPack = { ok: true; data: SeasonData } | { ok: false; data: null };
import HomeUpcoming from "@/components/HomeUpcoming";
import HomeLeaguePanels, { type HomeReportRow } from "@/components/HomeLeaguePanels";
import YoutubeFeed from "@/components/YoutubeFeed";
import { listFeaturedCompetitions, competitionDetailPath } from "@/lib/competitions";
import { getCachedSeasonData } from "@/lib/scorelab-cache";
import { compareMatchDateDesc, formatMatchDateHK } from "@/lib/scorelab-time";
import { fetchLatestVideos } from "@/lib/youtube";

interface HomePageProps {
  params: { lang: string };
  searchParams?: { q?: string | string[] };
}

export const dynamic = "force-dynamic";

const COMP_TITLE: Record<Lang, string> = {
  "zh-hk": "賽事",
  "zh-cn": "赛事",
  en: "Competitions",
};

function within<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      }
    );
  });
}

function reportRows(data: SeasonData, lang: Lang, leagueId: string): HomeReportRow[] {
  return data.matches
    .filter((match) => match.isMatchEnd && match.homeScore != null && match.awayScore != null)
    .sort((a, b) => compareMatchDateDesc(a.date, b.date))
    .slice(0, 3)
    .map((match) => ({
      id: match.id,
      date: formatMatchDateHK(match.date, lang),
      home: match.homeTeam,
      away: match.awayTeam,
      score: `${match.homeScore}–${match.awayScore}`,
      href: `/${lang}/news/${leagueId}/${match.id}`,
    }));
}

function firstQuery(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim().slice(0, 80);
}

/** 首頁：本週培康波聚在第一屏，搜尋和報名在上面。 */
export default async function HomePage({ params, searchParams }: HomePageProps) {
  const lang = params.lang as Lang;
  const query = firstQuery(searchParams?.q);
  const config = getConfig();
  const leagues = config.matches.leagues;
  const defaultLeague =
    leagues.find((league) => league.id === config.matches.defaultLeagueId) ?? leagues[0];

  const seasonMiss: SeasonPack = { ok: false, data: null };
  const [videos, seasonPack] = await Promise.all([
    within(fetchLatestVideos(4), 18000, [] as YoutubeVideo[]),
    defaultLeague
      ? within<SeasonPack>(
          getCachedSeasonData(defaultLeague.url).then((data) => ({ ok: true, data })),
          18000,
          seasonMiss
        )
      : Promise.resolve(seasonMiss),
  ]);

  const reports = seasonPack.ok && seasonPack.data && defaultLeague
    ? reportRows(seasonPack.data, lang, defaultLeague.id)
    : [];
  const competitions = listFeaturedCompetitions();

  return (
    <div className="overflow-x-clip bg-[#f0f4f4] text-[#082a2c]">
      {/* Hero → 功能鍵 → 活動橫 4 → 最新比賽影片（含比賽資訊） */}
      <HomeUpcoming lang={lang} query={query} />
      <YoutubeFeed lang={lang} layout="home" initialVideos={videos} />
      <HomeLeaguePanels
        lang={lang}
        leagues={leagues.map((league) => ({ id: league.id, season: league.season }))}
        defaultLeagueId={defaultLeague?.id ?? ""}
        initialOk={seasonPack.ok}
        initialStandings={seasonPack.data?.standings ?? []}
        initialReports={reports}
      />
      {competitions.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
          <h2 className="mb-3 font-heading text-xl font-bold">{COMP_TITLE[lang]}</h2>
          <ul className="space-y-3">
            {competitions.map((competition) => (
              <li key={competition.slug}>
                <Link
                  href={competitionDetailPath(competition.slug, lang)}
                  className="block rounded-xl border border-[#082a2c]/15 bg-[#ffffff] p-4 text-[#082a2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
                >
                  <p className="text-sm font-medium text-[#082a2c]">{competition.shortTitle[lang]}</p>
                  <p className="mt-1 font-heading text-lg font-semibold leading-snug">{competition.title[lang]}</p>
                  <p className="mt-2 text-sm text-[#082a2c]/70">
                    {competition.dateRange[lang]} · {competition.schedule[lang]}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
