import type { Lang } from '@/types';

export type HomeNavKey =
  | 'signup'
  | 'matches'
  | 'reports'
  | 'table'
  | 'videos'
  | 'competitions'
  | 'hall'
  | 'account'
  | 'shop'
  | 'kit';

export const HOME_NAV_ORDER: HomeNavKey[] = [
  'signup',
  'matches',
  'reports',
  'table',
  'videos',
  'competitions',
  'shop',
  'hall',
  'account',
  'kit',
];

/** 首頁八格。順序跟 BNC-019。商城只在底欄，團體服不佔這八格。 */
export const HOME_TILES: HomeNavKey[] = [
  'signup',
  'matches',
  'reports',
  'table',
  'videos',
  'competitions',
  'hall',
  'account',
];

export type ShellKey = 'home' | 'competitions' | 'signup' | 'shop' | 'account';

export const SHELL_ORDER: ShellKey[] = ['home', 'competitions', 'signup', 'shop', 'account'];

export const SHELL_LABEL: Record<Lang, Record<ShellKey, string>> = {
  'zh-hk': {
    home: '首頁',
    competitions: '賽事',
    signup: '報名',
    shop: '商城',
    account: '會員',
  },
  'zh-cn': {
    home: '首页',
    competitions: '赛事',
    signup: '报名',
    shop: '商城',
    account: '会员',
  },
  en: {
    home: 'Home',
    competitions: 'Competitions',
    signup: 'Sign up',
    shop: 'Shop',
    account: 'Account',
  },
};

export function shellHref(key: ShellKey, lang: Lang) {
  switch (key) {
    case 'home':
      return `/${lang}`;
    case 'competitions':
      return `/${lang}/competitions`;
    case 'signup':
      return `/${lang}/events`;
    case 'shop':
      return `/${lang}/shop`;
    case 'account':
      return `/${lang}/account`;
  }
}

export function shellActive(key: ShellKey, pathname: string, lang: Lang) {
  if (key === 'home') return isHomePath(pathname, lang);
  if (key === 'competitions') return pathname.startsWith(`/${lang}/competitions`);
  if (key === 'signup') return pathname.startsWith(`/${lang}/events`);
  if (key === 'shop') return pathname.startsWith(`/${lang}/shop`);
  return (
    pathname.startsWith(`/${lang}/account`) ||
    pathname.startsWith(`/${lang}/my-registrations`) ||
    pathname.startsWith(`/${lang}/my-teams`)
  );
}

export const HOME_NAV: Record<Lang, Record<HomeNavKey, string>> = {
  'zh-hk': {
    signup: '報名活動',
    matches: '比賽',
    reports: '戰報',
    table: '排名',
    videos: '影片',
    competitions: '賽事',
    hall: '名人堂',
    account: '會員',
    shop: '商城',
    kit: '團體服訂購',
  },
  'zh-cn': {
    signup: '活动报名',
    matches: '比赛',
    reports: '战报',
    table: '排名',
    videos: '影片',
    competitions: '赛事',
    hall: '名人堂',
    account: '会员',
    shop: '商城',
    kit: '团体服订购',
  },
  en: {
    signup: 'Sign up',
    matches: 'Matches',
    reports: 'Reports',
    table: 'Table',
    videos: 'Videos',
    competitions: 'Competitions',
    hall: 'Hall of Fame',
    account: 'Account',
    shop: 'Shop',
    kit: 'Team kit',
  },
};

export function isHomePath(pathname: string, lang: Lang) {
  return pathname === `/${lang}` || pathname === `/${lang}/`;
}

export function homeNavHref(key: HomeNavKey, lang: Lang, onHome: boolean) {
  switch (key) {
    case 'signup':
      return `/${lang}/events`;
    case 'matches':
      return `/${lang}/matches`;
    case 'reports':
      return `/${lang}/news`;
    case 'table':
      return onHome ? '#standings' : `/${lang}#standings`;
    case 'videos':
      return onHome ? '#videos' : `/${lang}#videos`;
    case 'competitions':
      return `/${lang}/competitions`;
    case 'hall':
      return `/${lang}/hall-of-fame`;
    case 'account':
      return `/${lang}/account`;
    case 'shop':
      return `/${lang}/shop`;
    case 'kit':
      return 'https://spocrzar.com/';
  }
}

export function homeNavActive(key: HomeNavKey, pathname: string, lang: Lang) {
  if (key === 'signup') return pathname.startsWith(`/${lang}/events`);
  if (key === 'matches') return pathname.startsWith(`/${lang}/matches`);
  if (key === 'reports') return pathname.startsWith(`/${lang}/news`);
  if (key === 'competitions') return pathname.startsWith(`/${lang}/competitions`);
  if (key === 'hall') return pathname.startsWith(`/${lang}/hall-of-fame`);
  if (key === 'shop') return pathname.startsWith(`/${lang}/shop`);
  if (key === 'kit') return false;
  if (key === 'account') {
    return (
      pathname.startsWith(`/${lang}/account`) ||
      pathname.startsWith(`/${lang}/my-registrations`) ||
      pathname.startsWith(`/${lang}/my-teams`)
    );
  }
  return false;
}
