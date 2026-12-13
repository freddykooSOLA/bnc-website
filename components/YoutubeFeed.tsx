"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import type { Lang, YoutubeVideo } from "@/types";
import { UI_TEXT } from "@/lib/i18n";
import LoadingSpinner from "./LoadingSpinner";

interface YoutubeFeedProps {
  lang: Lang;
  layout?: "default" | "home";
  initialVideos?: YoutubeVideo[];
}

const HOME_COPY: Record<Lang, { title: string; empty: string; info: string }> = {
  "zh-hk": { title: "最新比賽影片", empty: "暫時未有影片", info: "比賽資訊" },
  "zh-cn": { title: "最新比赛视频", empty: "暂时未有视频", info: "比赛资讯" },
  en: { title: "Match videos", empty: "No match videos yet", info: "Match info" },
};

const CHANNEL = "https://www.youtube.com/@BNCChampion";

function matchWhen(iso: string, lang: Lang): string {
  if (!iso || Number.isNaN(Date.parse(iso))) return "";
  return new Date(iso).toLocaleDateString(lang, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function HomeTile({ video, lang }: { video: YoutubeVideo; lang: Lang }) {
  const when = matchWhen(video.publishedAt, lang);
  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block min-w-0 overflow-hidden rounded-xl border border-[#082a2c]/15 bg-[#ffffff] text-[#082a2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
    >
      <div className="relative aspect-video bg-[#f0f4f4]">
        <Image
          src={video.thumbnail}
          alt={video.title}
          fill
          className="object-cover"
          unoptimized
          sizes="(min-width: 1280px) 25vw, 100vw"
        />
      </div>
      <div className="space-y-1 p-3">
        <p className="text-sm font-semibold leading-snug">{video.title}</p>
        {when ? (
          <p className="text-xs text-[#3e5254]">
            {HOME_COPY[lang].info} · {when}
          </p>
        ) : null}
      </div>
    </a>
  );
}

/** YouTube 最新影片区块 */
export default function YoutubeFeed({ lang, layout = "default", initialVideos }: YoutubeFeedProps) {
  const t = UI_TEXT[lang];
  const supplied = initialVideos !== undefined;
  const [videos, setVideos] = useState<YoutubeVideo[]>(initialVideos ?? []);
  const [loading, setLoading] = useState(!supplied);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (supplied) return;
    let cancelled = false;
    fetch("/api/youtube")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled) setVideos(data.videos ?? []);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [supplied]);

  if (layout === "home") {
    const copy = HOME_COPY[lang];
    const shown = videos.slice(0, 4);
    return (
      <section id="videos" className="mx-auto max-w-7xl scroll-mt-16 px-4 py-4 sm:px-6">
        <h2 className="mb-3 font-heading text-xl font-bold text-[#082a2c]">{copy.title}</h2>
        {shown.length === 0 ? (
          <a href={CHANNEL} className="text-sm font-semibold text-[#082a2c] underline">
            {copy.empty}
          </a>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {shown.map((video) => (
              <HomeTile key={video.id} video={video} lang={lang} />
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-primary mb-8">
        {t.latestVideos}
      </h2>

      {loading ? (
        <LoadingSpinner lang={lang} />
      ) : error || videos.length === 0 ? (
        <div className="card text-center text-gray-500 py-12">
          <p>{t.noVideos}</p>
          <a
            href={CHANNEL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-orange font-semibold"
          >
            {t.viewOnYoutube}
          </a>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <a
              key={video.id}
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card group hover:shadow-md transition-shadow p-0 overflow-hidden"
            >
              <div className="relative aspect-video bg-gray-100">
                <Image
                  src={video.thumbnail}
                  alt={video.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  unoptimized
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm text-primary line-clamp-2 group-hover:text-orange transition-colors">
                  {video.title}
                </h3>
                {video.publishedAt && !Number.isNaN(Date.parse(video.publishedAt)) ? (
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(video.publishedAt).toLocaleDateString(lang)}
                  </p>
                ) : null}
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
