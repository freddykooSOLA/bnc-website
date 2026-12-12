"use client";

import { useState } from "react";
import Link from "next/link";
import StandingsTable from "@/components/StandingsTable";
import { compareMatchDateDesc, formatMatchDateHK } from "@/lib/scorelab-time";
import type { Lang, SeasonData, StandingRow } from "@/types";

export interface HomeReportRow {
  id: string;
  date: string;
  home: string;
  away: string;
  score: string;
  href: string;
}

interface LeagueOption {
  id: string;
  season: string;
}

const COPY: Record<
  Lang,
  {
    reports: string;
    allReports: string;
    standings: string;
    fullTable: string;
    noReports: string;
    fail: string;
    retry: string;
    vs: string;
    leagues: string;
  }
> = {
  "zh-hk": {
    reports: "比賽戰報",
    allReports: "全部戰報",
    standings: "排名",
    fullTable: "完整排名",
    noReports: "暫時未有戰報",
    fail: "暫時載入不到",
    retry: "重試",
    vs: "對",
    leagues: "聯賽",
  },
  "zh-cn": {
    reports: "比赛战报",
    allReports: "全部战报",
    standings: "排名",
    fullTable: "完整排名",
    noReports: "暂时未有战报",
    fail: "暂时载入不到",
    retry: "重试",
    vs: "对",
    leagues: "联赛",
  },
  en: {
    reports: "Match reports",
    allReports: "All reports",
    standings: "Table",
    fullTable: "Full table",
    noReports: "No match reports yet",
    fail: "Could not load this",
    retry: "Retry",
    vs: "vs",
    leagues: "Leagues",
  },
};

function toReports(data: SeasonData, lang: Lang, leagueId: string): HomeReportRow[] {
  return (data.matches ?? [])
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

function PlaceholderRows() {
  return (
    <div aria-busy="true" className="space-y-2">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="h-8 rounded bg-[#082a2c]/10" />
      ))}
    </div>
  );
}

export default function HomeLeaguePanels({
  lang,
  leagues,
  defaultLeagueId,
  initialOk,
  initialStandings,
  initialReports,
}: {
  lang: Lang;
  leagues: LeagueOption[];
  defaultLeagueId: string;
  initialOk: boolean;
  initialStandings: StandingRow[];
  initialReports: HomeReportRow[];
}) {
  const copy = COPY[lang];
  const [selectedId, setSelectedId] = useState(defaultLeagueId);
  const [standings, setStandings] = useState(initialStandings);
  const [reports, setReports] = useState(initialReports);
  const [reportsState, setReportsState] = useState<"ready" | "loading" | "error">(
    initialOk ? "ready" : "error"
  );
  const [tableState, setTableState] = useState<"ready" | "loading" | "error">(
    initialOk ? "ready" : "error"
  );

  async function reload(leagueId: string, includeReports: boolean) {
    if (includeReports) setReportsState("loading");
    setTableState("loading");
    try {
      const res = await fetch(`/api/scorelab?seasonId=${encodeURIComponent(leagueId)}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("fail");
      const data = (await res.json()) as SeasonData;
      setStandings(data.standings ?? []);
      setTableState("ready");
      setSelectedId(leagueId);
      if (includeReports) {
        setReports(toReports(data, lang, leagueId));
        setReportsState("ready");
      }
    } catch {
      setTableState("error");
      if (includeReports) setReportsState("error");
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid items-start gap-8 xl:grid-cols-2 xl:gap-6">
        <article className="min-w-0 rounded-lg border border-[#082a2c]/15 bg-white p-4">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="font-heading text-xl font-bold">{copy.reports}</h2>
            <Link
              href={`/${lang}/news`}
              className="shrink-0 text-sm font-semibold text-[#082a2c] hover:underline"
            >
              {copy.allReports}
            </Link>
          </div>
          {reportsState === "loading" ? <PlaceholderRows /> : null}
          {reportsState === "error" ? (
            <div>
              <p className="text-sm text-[#082a2c]/70">{copy.fail}</p>
              <button
                type="button"
                onClick={() => reload(defaultLeagueId, true)}
                className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-[#f7931e] px-4 font-semibold text-[#082a2c] hover:opacity-90"
              >
                {copy.retry}
              </button>
            </div>
          ) : null}
          {reportsState === "ready" && reports.length === 0 ? (
            <Link href={`/${lang}/news`} className="text-sm font-semibold text-[#082a2c] hover:underline">
              {copy.noReports}
            </Link>
          ) : null}
          {reportsState === "ready" && reports.length > 0 ? (
            <ul>
              {reports.map((row) => (
                <li key={row.id} className="border-b border-[#082a2c]/15 last:border-b-0">
                  <Link
                    href={row.href}
                    className="grid grid-cols-[4.75rem_minmax(0,1fr)_auto] items-baseline gap-2 py-2 text-sm text-[#082a2c] hover:underline"
                  >
                    <span>{row.date}</span>
                    <span className="min-w-0 break-words">
                      {row.home} {copy.vs} {row.away}
                    </span>
                    <span className="font-semibold tabular-nums">{row.score}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </article>

        <article id="standings" className="min-w-0 scroll-mt-16 rounded-lg border border-[#082a2c]/15 bg-white p-4">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="font-heading text-xl font-bold">{copy.standings}</h2>
            <Link
              href={`/${lang}/matches`}
              className="shrink-0 text-sm font-semibold text-[#082a2c] hover:underline"
            >
              {copy.fullTable}
            </Link>
          </div>
          {leagues.length > 0 ? (
            <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={copy.leagues}>
              {leagues.map((league) => {
                const selected = league.id === selectedId;
                return (
                  <button
                    key={league.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      if (league.id !== selectedId) reload(league.id, false);
                    }}
                    className={`inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold ${
                      selected
                        ? "bg-[#082a2c] text-white"
                        : "border border-[#082a2c]/15 bg-white text-[#082a2c] hover:border-[#f7931e]"
                    }`}
                  >
                    {league.season}
                  </button>
                );
              })}
            </div>
          ) : null}
          {tableState === "loading" ? <PlaceholderRows /> : null}
          {tableState === "error" ? (
            <div>
              <p className="text-sm text-[#082a2c]/70">{copy.fail}</p>
              <button
                type="button"
                onClick={() => reload(selectedId, false)}
                className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-[#f7931e] px-4 font-semibold text-[#082a2c] hover:opacity-90"
              >
                {copy.retry}
              </button>
            </div>
          ) : null}
          {tableState === "ready" ? (
            <StandingsTable lang={lang} standings={standings} compact contained leagueId={selectedId} />
          ) : null}
        </article>
      </div>
    </section>
  );
}
