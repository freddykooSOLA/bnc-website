import type { Lang } from '@/types';
import { RADAR_AXES, RADAR_LABEL, type RadarAxis } from '@/lib/basketball-radar';
import RadarChart from '@/components/RadarChart';

type Props = {
  lang: Lang;
  percentiles: Record<RadarAxis, number>;
  gamesPlayed: number;
  averages?: Record<RadarAxis, number>;
};

const INSUFFICIENT: Record<Lang, string> = {
  'zh-hk': '場數不足（至少 3 場才顯示雷達）',
  'zh-cn': '场数不足（至少 3 场才显示雷达）',
  en: 'Not enough games played (radar needs at least 3).',
};

export default function BasketballRadar({ lang, percentiles, gamesPlayed, averages }: Props) {
  if (gamesPlayed < 3) {
    const av = averages ?? percentiles;
    return <RadarInsufficientNotice lang={lang} av={av} />;
  }

  const axes = RADAR_AXES.map((axis) => {
    const pct = percentiles[axis];
    const avg = averages?.[axis];
    return {
      key: axis,
      label: RADAR_LABEL[axis][lang],
      value: pct,
      caption: `${pct}%${avg != null ? ` · ${avg.toFixed(1)}` : ''}`,
    };
  });

  return (
    <div className="mx-auto w-full max-w-[min(100%,375px)] overflow-visible px-1">
      <RadarChart axes={axes} drawPolygon ariaLabel="Basketball ability radar" />
      <ul className="mt-4 grid grid-cols-2 gap-x-2 gap-y-2 text-sm text-gray-700">
        {RADAR_AXES.map((axis) => (
          <li key={axis} className="break-words">
            <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-orange/40 align-middle" aria-hidden />
            {RADAR_LABEL[axis][lang]} {percentiles[axis]}%
          </li>
        ))}
      </ul>
    </div>
  );
}

function RadarInsufficientNotice({
  lang,
  av,
}: {
  lang: Lang;
  av: Record<RadarAxis, number>;
}) {
  return (
    <div className="card max-w-full space-y-2 text-base">
      <p className="text-gray-700">{INSUFFICIENT[lang]}</p>
      <ul className="space-y-1 text-sm text-gray-600">
        {RADAR_AXES.map((axis) => (
          <li key={axis}>
            {RADAR_LABEL[axis][lang]}: {av[axis]?.toFixed(1) ?? '—'}
          </li>
        ))}
      </ul>
    </div>
  );
}
