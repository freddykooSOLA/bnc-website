import type { Lang } from '@/types';

export type SiteFaqItem = {
  question: string;
  answer: string;
};

/** AEO 問答。價錢不寫數字。退款與條款同一句。 */
export function siteFaqItems(lang: Lang): SiteFaqItem[] {
  if (lang === 'zh-cn') {
    return [
      {
        question: 'BNC 是谁？',
        answer:
          'BNC League（BNC 篮球联赛）是香港本地篮球联赛，由 SuperLearning 主办相关赛事。官网提供赛程、积分榜、赛果与报名。',
      },
      {
        question: '联赛做什么？',
        answer:
          'BNC 举办本地及大湾区篮球赛事，包括 BNC 篮球挑战联赛与 OCBC 华侨银行邀请赛。正式赛程与赛果在比赛页，数据由 ScoreLab 提供。',
      },
      {
        question: '怎样报名？',
        answer:
          '打开活动页或赛事页，选要参加的项目后填表。提交后会取得参考编号，工作人员可凭编号或二维码签到。费用报名后再计。',
      },
      {
        question: '怎样联络？',
        answer: '电话 +852 5240 0678。电邮 bncsportshkg@gmail.com。地址：香港九龙观塘成业街华成工商中心 10 楼 1006 室。',
      },
      {
        question: '可以退款吗？',
        answer: '收货、取货或服务确认后 7 日内可申请退款。详情见商城条款。',
      },
    ];
  }
  if (lang === 'en') {
    return [
      {
        question: 'Who is BNC?',
        answer:
          'BNC League is a Hong Kong local basketball league. SuperLearning hosts related events. This site publishes fixtures, standings, results, and registration.',
      },
      {
        question: 'What does the league do?',
        answer:
          'BNC runs local and Greater Bay Area basketball events, including the BNC Basketball Challenge League and the OCBC Wing Hang Bank Invitational. Fixtures and results are on the Matches page. ScoreLab supplies the data.',
      },
      {
        question: 'How do I register?',
        answer:
          'Open Events or Competitions, pick an item, and submit the form. Keep the reference number for check-in. Ask after signup.',
      },
      {
        question: 'How do I contact BNC?',
        answer:
          'Phone +852 5240 0678. Email bncsportshkg@gmail.com. Address: Room 1006, 10/F, Wah Shing Centre, Shing Yip Street, Kwun Tong, Kowloon, Hong Kong.',
      },
      {
        question: 'Can I ask for a refund?',
        answer:
          'You may apply for a refund within 7 days after receiving goods, pickup, or service confirmation. See shop terms.',
      },
    ];
  }
  return [
    {
      question: 'BNC 是誰？',
      answer:
        'BNC League（BNC 籃球聯賽）是香港本地籃球聯賽，由 SuperLearning 主辦相關賽事。官網提供賽程、積分榜、賽果與報名。',
    },
    {
      question: '聯賽做甚麼？',
      answer:
        'BNC 舉辦本地及大灣區籃球賽事，包括 BNC 籃球挑戰聯賽與 OCBC 華僑銀行邀請賽。正式賽程與賽果在比賽頁，數據由 ScoreLab 提供。',
    },
    {
      question: '怎樣報名？',
      answer:
        '打開活動頁或賽事頁，選要參加的項目後填表。提交後會取得參考編號，工作人員可憑編號或二維碼簽到。費用報名後再計。',
    },
    {
      question: '怎樣聯絡？',
      answer: '電話 +852 5240 0678。電郵 bncsportshkg@gmail.com。地址：香港九龍觀塘成業街華成工商中心 10 樓 1006 室。',
    },
    {
      question: '可以退款嗎？',
      answer: '收貨、取貨或服務確認後 7 日內可申請退款。詳情見商城條款。',
    },
  ];
}
