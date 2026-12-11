import {
  isEventFull,
  isRegistrationOpen,
  LEAGUE_EVENTS,
  type LeagueEvent,
} from '@/lib/events-catalog';
import { eventCapacityLabel } from '@/lib/event-capacity-label';
import { countRegistrationsForEvent } from '@/lib/ledger';
import type { Lang } from '@/types';

export function upcomingPublishedEvents(now: Date = new Date()): LeagueEvent[] {
  return LEAGUE_EVENTS.filter(
    (event) => event.published === true && new Date(event.startsAt).getTime() > now.getTime()
  ).sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
}

export function pastPublishedEvents(now: Date = new Date()): LeagueEvent[] {
  return LEAGUE_EVENTS.filter(
    (event) => event.published === true && new Date(event.startsAt).getTime() <= now.getTime()
  ).sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());
}

/** 畫面拆成 13/12 與 13:00–15:00。結束時間沿用活動單「開始後兩小時」。 */
export function eventSlipClock(startsAt: string): { date: string; time: string } {
  const start = new Date(startsAt);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const parts = (date: Date) => {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Hong_Kong',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
    const pick = (type: Intl.DateTimeFormatPartTypes) =>
      formatted.find((part) => part.type === type)?.value ?? '';
    return { day: pick('day'), month: pick('month'), hour: pick('hour'), minute: pick('minute') };
  };
  const startParts = parts(start);
  const endParts = parts(end);
  return {
    date: `${startParts.day}/${startParts.month}`,
    time: `${startParts.hour}:${startParts.minute}–${endParts.hour}:${endParts.minute}`,
  };
}

const CAPACITY_FALLBACK: Record<Lang, (count: number) => string> = {
  'zh-hk': (count) => `名額 ${count}`,
  'zh-cn': (count) => `名额 ${count}`,
  en: (count) => `${count} spots`,
};

export async function eventSlipStatus(event: LeagueEvent, lang: Lang) {
  const fallbackCapacity = event.capacity != null ? CAPACITY_FALLBACK[lang](event.capacity) : null;
  let registered = 0;
  let counted = false;
  try {
    registered = await Promise.race([
      countRegistrationsForEvent(event.slug),
      new Promise<number>((_, reject) => {
        setTimeout(() => reject(new Error('capacity-timeout')), 1500);
      }),
    ]);
    counted = true;
  } catch {
    counted = false;
  }
  const open = isRegistrationOpen(event) && !(counted && isEventFull(event, registered));
  const capacity = counted ? eventCapacityLabel(event, registered, lang) : fallbackCapacity;
  return { open, capacity };
}
