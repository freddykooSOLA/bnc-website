import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import SignInGate from '@/components/SignInGate';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import { loadMemberAccount, ROLE_LABEL } from '@/lib/member-account';
import PlayerLinkSection from '@/components/PlayerLinkSection';
import MemberPassportPanel from '@/components/MemberPassportPanel';
import { loadMemberPassportView } from '@/lib/member-passport';
import { databaseEnabled, prisma } from '@/lib/prisma';
import type { Lang } from '@/types';
import type { MemberRoleType } from '@prisma/client';

const COPY: Record<
  Lang,
  {
    title: string;
    signIn: string;
    roles: string;
    myTeamsLeader: string;
    myTeamsPlayer: string;
    myEntries: string;
    followedTeams: string;
    noDb: string;
    status: string;
    noRoles: string;
    defaultFan: string;
    manageRoster: string;
    more: string;
    scorelab: string;
    openMatches: string;
    emptyTeams: string;
    emptyEntries: string;
    emptyFollows: string;
  }
> = {
  'zh-hk': {
    title: '我的帳戶',
    signIn: '用 Google 登入後，即可查看會員卡與填寫成績。',
    roles: '身份',
    myTeamsLeader: '我帶領的球隊',
    myTeamsPlayer: '我效力的球隊',
    myEntries: '我的報名',
    followedTeams: '我關注的球隊',
    noDb: '資料庫未啟用時，僅顯示登入資料與已關注球隊。',
    status: '狀態',
    noRoles: '尚未設定額外身份',
    defaultFan: '粉絲（預設）',
    manageRoster: '管理名單',
    more: '球隊、報名與關注',
    scorelab: '比賽與 ScoreLab',
    openMatches: '打開比賽頁',
    emptyTeams: '尚未加入或帶領球隊',
    emptyEntries: '暫無報名',
    emptyFollows: '尚未關注球隊',
  },
  'zh-cn': {
    title: '我的账户',
    signIn: '用 Google 登录后，即可查看会员卡与填写成绩。',
    roles: '身份',
    myTeamsLeader: '我带领的球队',
    myTeamsPlayer: '我效力的球队',
    myEntries: '我的报名',
    followedTeams: '我关注的球队',
    noDb: '数据库未启用时，仅显示登录资料与已关注球队。',
    status: '状态',
    noRoles: '尚未设定额外身份',
    defaultFan: '粉丝（默认）',
    manageRoster: '管理名单',
    more: '球队、报名与关注',
    scorelab: '比赛与 ScoreLab',
    openMatches: '打开比赛页',
    emptyTeams: '尚未加入或带领球队',
    emptyEntries: '暂无报名',
    emptyFollows: '尚未关注球队',
  },
  en: {
    title: 'My account',
    signIn: 'Sign in with Google to see your member card and fill in your record.',
    roles: 'Roles',
    myTeamsLeader: 'Teams I manage',
    myTeamsPlayer: 'Teams I play for',
    myEntries: 'My entries',
    followedTeams: 'Teams I follow',
    noDb: 'Without a database, only your sign-in and followed teams are shown.',
    status: 'Status',
    noRoles: 'No extra roles yet',
    defaultFan: 'Fan (default)',
    manageRoster: 'Manage roster',
    more: 'Teams, entries & follows',
    scorelab: 'Matches & ScoreLab',
    openMatches: 'Open matches',
    emptyTeams: 'No teams yet',
    emptyEntries: 'No entries yet',
    emptyFollows: 'No followed teams yet',
  },
};

const LINK = 'text-[#b86308] hover:underline';

export async function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Promise<Metadata> {
  if (!isValidLang(params.lang)) return {};
  const title = {
    'zh-hk': COPY['zh-hk'].title,
    'zh-cn': COPY['zh-cn'].title,
    en: COPY.en.title,
  };
  return generatePageMetadata(
    params.lang,
    getConfig(),
    {
      title,
      description: title,
    },
    '/account'
  );
}

export default async function AccountPage({ params }: { params: { lang: string } }) {
  if (!isValidLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const copy = COPY[lang];
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <div className="min-h-[calc(100dvh-8rem)] bg-[#f0f4f4]">
        <div className="mx-auto flex max-w-lg flex-col gap-6 px-4 pb-8 pt-6 sm:px-6">
          <h1 className="font-heading text-2xl font-bold text-[#082a2c] [text-wrap:balance]">
            {copy.title}
          </h1>
          <SignInGate lang={lang} callbackPath={`/${lang}/account`} prompt={copy.signIn} />
        </div>
      </div>
    );
  }

  const account = databaseEnabled() ? await loadMemberAccount(session.user.id) : null;
  const passport = await loadMemberPassportView(session.user.id);

  const follows =
    databaseEnabled()
      ? await prisma.teamFollow.findMany({
          where: { memberId: session.user.id },
          orderBy: { createdAt: 'desc' },
        })
      : [];

  const roleTags: MemberRoleType[] =
    account && account.roles.length > 0 ? account.roles : [];

  const hasLeader = Boolean(account && account.leaderTeams.length > 0);
  const hasPlayer = Boolean(account && account.playerTeams.length > 0);
  const hasEntries = Boolean(account && account.entries.length > 0);

  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[#f0f4f4]">
      <div className="mx-auto max-w-5xl space-y-6 px-4 pb-10 pt-4 sm:px-6 lg:px-8">
        <MemberPassportPanel
          lang={lang}
          name={session.user.name || session.user.email || ''}
          points={passport.points}
          data={passport.data}
          hasApprovedStats={passport.hasApprovedStats}
          dbReady={passport.dbReady}
        />

        <details className="overflow-hidden rounded-xl border border-[#d9e4e4] bg-white open:shadow-sm">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-heading text-base font-bold text-[#082a2c] marker:content-none [&::-webkit-details-marker]:hidden">
            <span>{copy.more}</span>
            <span aria-hidden className="text-[#f7931e]">
              ▾
            </span>
          </summary>
          <div className="space-y-6 border-t border-[#d9e4e4] px-4 py-4">
            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#082a2c]">{copy.roles}</h2>
              <RoleTags lang={lang} roles={roleTags} copy={copy} />
            </section>

            {!account ? <p className="text-sm text-[#3e5254]">{copy.noDb}</p> : null}

            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold text-[#082a2c]">{copy.myTeamsLeader}</h2>
              {hasLeader
                ? account!.leaderTeams.map((team) => (
                    <TeamCard key={team.teamId} team={team} lang={lang} copy={copy} showManage />
                  ))
                : (
                    <p className="text-sm text-[#3e5254]">{copy.emptyTeams}</p>
                  )}
            </section>

            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold text-[#082a2c]">{copy.myTeamsPlayer}</h2>
              {hasPlayer
                ? account!.playerTeams.map((team) => (
                    <TeamCard key={`player-${team.teamId}`} team={team} lang={lang} copy={copy} />
                  ))
                : (
                    <p className="text-sm text-[#3e5254]">{copy.emptyTeams}</p>
                  )}
            </section>

            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold text-[#082a2c]">{copy.myEntries}</h2>
              {hasEntries ? (
                <ul className="space-y-2 text-sm">
                  {account!.entries.map((entry) => (
                    <li key={entry.ref} className="[overflow-wrap:anywhere]">
                      <Link href={`/${lang}/competitions/${entry.slug}`} className={LINK}>
                        {entry.competitionTitle}
                      </Link>
                      <span className="text-[#3e5254]">
                        {' '}
                        · {entry.ref} · {copy.status} {entry.status}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#3e5254]">{copy.emptyEntries}</p>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold text-[#082a2c]">{copy.followedTeams}</h2>
              {follows.length === 0 ? (
                <p className="text-sm text-[#3e5254]">
                  {copy.emptyFollows}{' '}
                  <Link href={`/${lang}/my-teams`} className={LINK}>
                    {copy.followedTeams}
                  </Link>
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {follows.map((f) => (
                    <li key={f.id}>
                      <Link
                        href={`/${lang}/teams/${f.leagueId}/${f.teamId}`}
                        className={`${LINK} [overflow-wrap:anywhere]`}
                      >
                        {f.teamName}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#082a2c]">{copy.scorelab}</h2>
              <Link
                href={`/${lang}/matches`}
                className={`inline-flex min-h-11 items-center text-base font-semibold ${LINK}`}
              >
                {copy.openMatches}
              </Link>
              {databaseEnabled() ? <PlayerLinkSection lang={lang} /> : null}
            </section>
          </div>
        </details>
      </div>
    </div>
  );
}

function RoleTags({
  lang,
  roles,
  copy,
}: {
  lang: Lang;
  roles: MemberRoleType[];
  copy: (typeof COPY)['zh-hk'];
}) {
  const tags =
    roles.length > 0
      ? roles.map((role) => ROLE_LABEL[role][lang])
      : [copy.defaultFan];
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((label) => (
        <span
          key={label}
          className="rounded-full bg-[#f7931e]/15 px-2 py-1 text-xs font-medium text-[#082a2c]"
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function TeamCard({
  team,
  lang,
  copy,
  showManage,
}: {
  team: {
    teamId: string;
    teamName: string;
    bank: string;
    entryRef?: string;
    entryStatus?: string;
    competitionSlug?: string;
    competitionTitle?: string;
  };
  lang: Lang;
  copy: (typeof COPY)['zh-hk'];
  showManage?: boolean;
}) {
  return (
    <div className="space-y-1 rounded-xl border border-[#d9e4e4] bg-[#f0f4f4] p-4 text-sm">
      <p className="font-medium text-[#082a2c] [overflow-wrap:anywhere]">{team.teamName}</p>
      <p className="text-[#3e5254] [overflow-wrap:anywhere]">{team.bank}</p>
      {team.competitionTitle && team.competitionSlug ? (
        <p>
          <Link href={`/${lang}/competitions/${team.competitionSlug}`} className={LINK}>
            {team.competitionTitle}
          </Link>
        </p>
      ) : null}
      {team.entryRef ? (
        <p className="text-[#3e5254]">
          {team.entryRef} · {copy.status} {team.entryStatus}
        </p>
      ) : null}
      {showManage ? (
        <Link
          href={`/${lang}/account/teams/${team.teamId}`}
          className={`inline-flex min-h-11 items-center text-base ${LINK}`}
        >
          {copy.manageRoster}
        </Link>
      ) : null}
    </div>
  );
}
