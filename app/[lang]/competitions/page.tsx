import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import CompetitionPromoCard from '@/components/CompetitionPromoCard';
import { listFeaturedCompetitions } from '@/lib/competitions';
import type { Lang } from '@/types';

export async function generateMetadata({ params }: { params: { lang: string } }): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const title = {
    'zh-hk': '籃球邀請賽 | BNC 籃球聯賽',
    'zh-cn': '篮球邀请赛 | BNC 篮球联赛',
    en: 'Invitationals | BNC Basketball League',
  };
  const description = {
    'zh-hk': 'BNC 籃球邀請賽章程、賽程及球隊網上報名。',
    'zh-cn': 'BNC 篮球邀请赛章程、赛程及球队网上报名。',
    en: 'BNC invitational rules, schedules and online team entry.',
  };
  return generatePageMetadata(params.lang, getConfig(), { title, description }, '/competitions');
}

export default function CompetitionsIndexPage({ params }: { params: { lang: string } }) {
  if (!isValidLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const competitions = listFeaturedCompetitions();
  const heading = {
    'zh-hk': '籃球邀請賽',
    'zh-cn': '篮球邀请赛',
    en: 'Basketball invitationals',
  }[lang];

  return (
    <div className="bg-light-bg">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <h1 className="font-heading text-3xl font-bold text-primary text-balance">{heading}</h1>
        <div className="space-y-4">
          {competitions.map((competition) => (
            <CompetitionPromoCard key={competition.slug} lang={lang} competition={competition} />
          ))}
        </div>
      </div>
    </div>
  );
}