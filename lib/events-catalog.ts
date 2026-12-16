import type { LocalizedString } from '@/types';

/** 聯賽／波聚活動。公開列表只顯示 published: true。 */
export interface LeagueEvent {
  slug: string;
  title: LocalizedString;
  summary: LocalizedString;
  startsAt: string;
  registerBy: string;
  /** 名額上限。未設定則不限制。 */
  capacity?: number;
  location: LocalizedString;
  feeNote: LocalizedString;
  /** Listed as a real activity on home / events. */
  published?: boolean;
  /** Show FPS / Alipay instructions on the detail and ticket pages. */
  collectPayment?: boolean;
  operatorNote?: LocalizedString;
}

export const LEAGUE_EVENTS: LeagueEvent[] = [
  {
    slug: 'basketball-meetup-2026-10-09',
    published: false,
    collectPayment: true,
    title: {
      'zh-hk': 'BNC 籃球聚會',
      'zh-cn': 'BNC 篮球聚会',
      en: 'BNC basketball meetup',
    },
    summary: {
      'zh-hk': '歡迎球友一起打波。每場名額 20 人，費用 HK$50／位。',
      'zh-cn': '欢迎球友一起打球。每场名额 20 人，费用 HK$50／位。',
      en: 'Open run for players. 20 spots per session, HK$50 per person.',
    },
    startsAt: '2026-10-09T19:00:00+08:00',
    registerBy: '2026-10-09T18:30:00+08:00',
    capacity: 20,
    location: {
      'zh-hk': '調景嶺體育館 B 場',
      'zh-cn': '调景岭体育馆 B 场',
      en: 'Tiu Keng Leng Sports Centre — Court B',
    },
    feeNote: {
      'zh-hk': 'HK$50／位（FPS 或 Alipay）',
      'zh-cn': 'HK$50／位（FPS 或 Alipay）',
      en: 'HK$50 per person (FPS or Alipay)',
    },
  },
  {
    slug: 'basketball-meetup-2026-10-19',
    published: false,
    collectPayment: true,
    title: {
      'zh-hk': 'BNC 籃球聚會',
      'zh-cn': 'BNC 篮球聚会',
      en: 'BNC basketball meetup',
    },
    summary: {
      'zh-hk': '歡迎球友一起打波。每場名額 20 人，費用 HK$50／位。',
      'zh-cn': '欢迎球友一起打球。每场名额 20 人，费用 HK$50／位。',
      en: 'Open run for players. 20 spots per session, HK$50 per person.',
    },
    startsAt: '2026-10-19T19:00:00+08:00',
    registerBy: '2026-10-19T18:30:00+08:00',
    capacity: 20,
    location: {
      'zh-hk': '林士德體育館 A 場',
      'zh-cn': '林士德体育馆 A 场',
      en: 'Lam Shek Te Sports Centre — Court A',
    },
    feeNote: {
      'zh-hk': 'HK$50／位（FPS 或 Alipay）',
      'zh-cn': 'HK$50／位（FPS 或 Alipay）',
      en: 'HK$50 per person (FPS or Alipay)',
    },
  },
  {
    slug: 'basketball-meetup-2026-10-23',
    published: false,
    collectPayment: true,
    title: {
      'zh-hk': 'BNC 籃球聚會',
      'zh-cn': 'BNC 篮球聚会',
      en: 'BNC basketball meetup',
    },
    summary: {
      'zh-hk': '歡迎球友一起打波。每場名額 20 人，費用 HK$50／位。',
      'zh-cn': '欢迎球友一起打球。每场名额 20 人，费用 HK$50／位。',
      en: 'Open run for players. 20 spots per session, HK$50 per person.',
    },
    startsAt: '2026-10-23T19:00:00+08:00',
    registerBy: '2026-10-23T18:30:00+08:00',
    capacity: 20,
    location: {
      'zh-hk': '調景嶺體育館 B 場',
      'zh-cn': '调景岭体育馆 B 场',
      en: 'Tiu Keng Leng Sports Centre — Court B',
    },
    feeNote: {
      'zh-hk': 'HK$50／位（FPS 或 Alipay）',
      'zh-cn': 'HK$50／位（FPS 或 Alipay）',
      en: 'HK$50 per person (FPS or Alipay)',
    },
  },
  {
    slug: 'basketball-meetup-2026-10-26',
    published: false,
    collectPayment: true,
    title: {
      'zh-hk': 'BNC 籃球聚會',
      'zh-cn': 'BNC 篮球聚会',
      en: 'BNC basketball meetup',
    },
    summary: {
      'zh-hk': '歡迎球友一起打波。每場名額 20 人，費用 HK$50／位。',
      'zh-cn': '欢迎球友一起打球。每场名额 20 人，费用 HK$50／位。',
      en: 'Open run for players. 20 spots per session, HK$50 per person.',
    },
    startsAt: '2026-10-26T19:00:00+08:00',
    registerBy: '2026-10-26T18:30:00+08:00',
    capacity: 20,
    location: {
      'zh-hk': '九龍灣體育館 B 場',
      'zh-cn': '九龙湾体育馆 B 场',
      en: 'Kowloon Bay Sports Centre — Court B',
    },
    feeNote: {
      'zh-hk': 'HK$50／位（FPS 或 Alipay）',
      'zh-cn': 'HK$50／位（FPS 或 Alipay）',
      en: 'HK$50 per person (FPS or Alipay)',
    },
  },
  {
    slug: 'peikang-run-2026-12-13',
    published: true,
    collectPayment: true,
    title: {
      'zh-hk': '培康物理治療特約 — 籃球波聚',
      'zh-cn': '培康物理治疗特约 — 篮球波聚',
      en: 'Rehab Motion presents — basketball run',
    },
    summary: {
      'zh-hk': '13/12（日）13:00–15:00，觀塘瑞和街體育館。名額 20 人。原價 HK$70，會員價 HK$35。先登入帳戶再報名。',
      'zh-cn': '13/12（日）13:00–15:00，观塘瑞和街体育馆。名额 20 人。原价 HK$70，会员价 HK$35。先登录账户再报名。',
      en: 'Sun 13 Dec, 1:00–3:00 pm, Kwun Tong Shui Wo Street Sports Centre. 20 spots. HK$70, or HK$35 for members. Sign in, then register.',
    },
    startsAt: '2026-12-13T13:00:00+08:00',
    registerBy: '2026-12-13T12:30:00+08:00',
    capacity: 20,
    location: {
      'zh-hk': '觀塘瑞和街體育館',
      'zh-cn': '观塘瑞和街体育馆',
      en: 'Kwun Tong Shui Wo Street Sports Centre',
    },
    feeNote: {
      'zh-hk': '原價 HK$70／位，會員價 HK$35／位（名額 20）',
      'zh-cn': '原价 HK$70／位，会员价 HK$35／位（名额 20）',
      en: 'HK$70 per person, HK$35 for members (20 spots)',
    },
  },
  {
    slug: 'peikang-run-2026-12-15',
    published: true,
    collectPayment: true,
    title: {
      'zh-hk': '培康物理治療特約 — 籃球波聚',
      'zh-cn': '培康物理治疗特约 — 篮球波聚',
      en: 'Rehab Motion presents — basketball run',
    },
    summary: {
      'zh-hk': '15/12（二）21:00–23:00，深水埗北河街體育館 B 場。名額 20 人。原價 HK$70，會員價 HK$35。',
      'zh-cn': '15/12（二）21:00–23:00，深水埗北河街体育馆 B 场。名额 20 人。原价 HK$70，会员价 HK$35。',
      en: 'Tue 15 Dec, 9:00–11:00 pm, Pei Ho Street Sports Centre Court B. 20 spots. HK$70, or HK$35 for members.',
    },
    startsAt: '2026-12-15T21:00:00+08:00',
    registerBy: '2026-12-15T20:30:00+08:00',
    capacity: 20,
    location: {
      'zh-hk': '深水埗北河街體育館 B 場',
      'zh-cn': '深水埗北河街体育馆 B 场',
      en: 'Sham Shui Po Pei Ho Street Sports Centre — Court B',
    },
    feeNote: {
      'zh-hk': '原價 HK$70／位，會員價 HK$35／位（名額 20）',
      'zh-cn': '原价 HK$70／位，会员价 HK$35／位（名额 20）',
      en: 'HK$70 per person, HK$35 for members (20 spots)',
    },
  },
  {
    slug: 'peikang-run-2026-12-29',
    published: true,
    collectPayment: true,
    title: {
      'zh-hk': '培康物理治療特約 — 籃球波聚',
      'zh-cn': '培康物理治疗特约 — 篮球波聚',
      en: 'Rehab Motion presents — basketball run',
    },
    summary: {
      'zh-hk': '29/12（二）21:00–23:00，深水埗北河街體育館 B 場。名額 20 人。原價 HK$70，會員價 HK$35。',
      'zh-cn': '29/12（二）21:00–23:00，深水埗北河街体育馆 B 场。名额 20 人。原价 HK$70，会员价 HK$35。',
      en: 'Tue 29 Dec, 9:00–11:00 pm, Pei Ho Street Sports Centre Court B. 20 spots. HK$70, or HK$35 for members.',
    },
    startsAt: '2026-12-29T21:00:00+08:00',
    registerBy: '2026-12-29T20:30:00+08:00',
    capacity: 20,
    location: {
      'zh-hk': '深水埗北河街體育館 B 場',
      'zh-cn': '深水埗北河街体育馆 B 场',
      en: 'Sham Shui Po Pei Ho Street Sports Centre — Court B',
    },
    feeNote: {
      'zh-hk': '原價 HK$70／位，會員價 HK$35／位（名額 20）',
      'zh-cn': '原价 HK$70／位，会员价 HK$35／位（名额 20）',
      en: 'HK$70 per person, HK$35 for members (20 spots)',
    },
  },
];

export function getEvent(slug: string) {
  return LEAGUE_EVENTS.find((event) => event.slug === slug) || null;
}

export function isRegistrationOpen(event: LeagueEvent, now: Date = new Date()) {
  return now.getTime() <= new Date(event.registerBy).getTime();
}

export function isEventFull(event: LeagueEvent, registeredCount: number) {
  if (event.capacity == null) return false;
  return registeredCount >= event.capacity;
}

export function spotsRemaining(event: LeagueEvent, registeredCount: number) {
  if (event.capacity == null) return null;
  return Math.max(0, event.capacity - registeredCount);
}
