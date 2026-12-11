import { eventSlipClock } from '@/lib/event-slip-clock';
import type { LeagueEvent } from '@/lib/events-catalog';
import type { Lang } from '@/types';

const BASE = (process.env.NEXT_PUBLIC_BASE_URL || 'https://bncleague.com').replace(/\/$/, '');

export function eventAbsoluteUrl(lang: Lang, slug: string) {
  return `${BASE}/${lang}/events/${slug}`;
}

function weekdayLabel(startsAt: string, lang: Lang) {
  const locale = lang === 'en' ? 'en-GB' : lang === 'zh-cn' ? 'zh-CN' : 'zh-HK';
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'Asia/Hong_Kong',
    weekday: 'short',
  }).format(new Date(startsAt));
}

export function eventInviteText(
  event: LeagueEvent,
  lang: Lang,
  url: string,
  capacity: string | null
) {
  const clock = eventSlipClock(event.startsAt);
  const weekday = weekdayLabel(event.startsAt, lang);
  const title = event.title[lang];
  const place = event.location[lang];
  const fee = event.feeNote[lang];
  const spots = capacity ? `\n${lang === 'en' ? 'Places' : lang === 'zh-cn' ? '名额' : '名額'}：${capacity}` : '';

  if (lang === 'en') {
    return `【BNC invitation】${title}

Date: ${clock.date} (${weekday})
Time: ${clock.time}
Venue: ${place}
Fee: ${fee}${spots}

I'd like to invite you. Open this link to see the session and register:
${url}`;
  }

  const heading = lang === 'zh-cn' ? '【BNC 活动邀请】' : '【BNC 活動邀請】';
  const dateLabel = lang === 'zh-cn' ? '日期' : '日期';
  const timeLabel = lang === 'zh-cn' ? '时间' : '時間';
  const placeLabel = lang === 'zh-cn' ? '地点' : '地點';
  const feeLabel = lang === 'zh-cn' ? '费用' : '費用';
  const ask =
    lang === 'zh-cn'
      ? '我想邀请你一起参加。点下面连结看详情和报名：'
      : '我想邀請你一齊參加。點下面連結睇詳情同報名：';

  return `${heading}${title}

${dateLabel}：${clock.date}（${weekday}）
${timeLabel}：${clock.time}
${placeLabel}：${place}
${feeLabel}：${fee}${spots}

${ask}
${url}`;
}
