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
