import type { MetadataRoute } from 'next';
import { LANGUAGES } from '@/lib/i18n';
import { listPublicEvents, SHOP_SECTION_PUBLIC } from '@/lib/public-catalog';
import { livePublicShopCategories, livePublicShopProducts } from '@/lib/shop-listed';
import { getConfig } from '@/lib/config';
import { getCachedSeasonData } from '@/lib/scorelab-cache';
import { listFeaturedCompetitions } from '@/lib/competitions';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://bncleague.com';

/** ScoreLab 資料在 build 時可能不可用；請求時生成 */
export const dynamic = 'force-dynamic';
export const revalidate = 300;

const STATIC_PAGES = [
  '',
  '/about',
  '/faq',
  '/privacy',
  '/refund',
  '/referral',
  '/matches',
  '/hall-of-fame',
  '/news',
  ...(SHOP_SECTION_PUBLIC
    ? [
        '/shop',
        '/shop/terms',
        ...livePublicShopCategories().map((category) => `/shop/${category.id}`),
        ...livePublicShopProducts().map((product) => `/shop/product/${product.slug}`),
      ]
    : []),
  ...listPublicEvents().map((event) => `/events/${event.slug}`),
  ...(listPublicEvents().length ? ['/events'] : []),
  '/competitions',
  ...listFeaturedCompetitions().flatMap((c) => [
    `/competitions/${c.slug}`,
    `/competitions/${c.slug}/register`,
  ]),
];

async function scorelabDynamicPaths(): Promise<string[]> {
  const config = getConfig();
  const leagues = [...config.matches.leagues, ...config.matches.archiveLeagues];
  const paths: string[] = [];
  const seen = new Set<string>();

  for (const league of leagues) {
    try {
      const data = await getCachedSeasonData(league.url);
      for (const team of data.standings) {
        if (!team.teamId) continue;
        const path = `/teams/${league.id}/${team.teamId}`;
        if (!seen.has(path)) {
          seen.add(path);
          paths.push(path);
        }
      }
      if (data.playerStats) {
        for (const playerId of Object.keys(data.playerStats)) {
          const path = `/players/${league.id}/${playerId}`;
          if (!seen.has(path)) {
            seen.add(path);
            paths.push(path);
          }
        }
      }
      for (const match of data.matches) {
        if (match.isMatchEnd && match.id) {
          const path = `/news/${league.id}/${match.id}`;
          if (!seen.has(path)) {
            seen.add(path);
            paths.push(path);
          }
        }
      }
    } catch {
      // skip league if ScoreLab unavailable at build time
    }
  }
  return paths;
}

/** 自动生成 sitemap.xml */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dynamicPaths = await scorelabDynamicPaths();
  const pages = [...STATIC_PAGES, ...dynamicPaths];
  const entries: MetadataRoute.Sitemap = [];

  for (const lang of LANGUAGES) {
    for (const page of pages) {
      const isTeam = page.startsWith('/teams/');
      const isPlayer = page.startsWith('/players/');
      const isNews = page.startsWith('/news/');
      entries.push({
        url: `${BASE_URL}/${lang}${page}`,
        lastModified: new Date(),
        changeFrequency: page === '' ? 'daily' : 'weekly',
        priority: page === ''
          ? 1
          : isTeam || isPlayer
            ? 0.7
            : isNews
              ? 0.65
              : 0.8,
        alternates: {
          languages: Object.fromEntries(
            LANGUAGES.map((l) => [l, `${BASE_URL}/${l}${page}`])
          ),
        },
      });
    }
  }

  return entries;
}
