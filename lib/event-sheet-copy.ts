import type { Lang } from '@/types';

export const EVENT_SHEET_COPY: Record<
  Lang,
  {
    upcoming: string;
    past: string;
    place: string;
    fee: string;
    spots: string;
    closes: string;
    register: string;
    view: string;
    closed: string;
    full: string;
    link: string;
    copyLink: string;
    copyInvite: string;
    copied: string;
    whatsapp: string;
    inviteHeading: string;
    empty: string;
  }
> = {
  'zh-hk': {
    upcoming: '即將舉行',
    past: '已舉行',
    place: '地點',
    fee: '費用',
    spots: '名額',
    closes: '截止',
    register: '立即報名',
    view: '查看活動',
    closed: '報名已截止',
    full: '已額滿',
    link: '報名連結',
    copyLink: '複製連結',
    copyInvite: '複製邀請文字',
    copied: '已複製',
    whatsapp: 'WhatsApp 發送邀請',
    inviteHeading: '活動邀請',
    empty: '暫時未有新活動',
  },
  'zh-cn': {
    upcoming: '即将举行',
    past: '已举行',
    place: '地点',
    fee: '费用',
    spots: '名额',
    closes: '截止',
    register: '立即报名',
    view: '查看活动',
    closed: '报名已截止',
    full: '已额满',
    link: '报名连结',
    copyLink: '复制连结',
    copyInvite: '复制邀请文字',
    copied: '已复制',
    whatsapp: 'WhatsApp 发送邀请',
    inviteHeading: '活动邀请',
    empty: '暂时未有新活动',
  },
  en: {
    upcoming: 'Coming up',
    past: 'Earlier sessions',
    place: 'Venue',
    fee: 'Fee',
    spots: 'Places',
    closes: 'Closes',
    register: 'Register',
    view: 'View session',
    closed: 'Registration closed',
    full: 'Full',
    link: 'Registration link',
    copyLink: 'Copy link',
    copyInvite: 'Copy invitation',
    copied: 'Copied',
    whatsapp: 'Send on WhatsApp',
    inviteHeading: 'Invitation',
    empty: 'No upcoming sessions',
  },
};

