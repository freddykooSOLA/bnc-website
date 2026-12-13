import { Prisma } from '@prisma/client';
import { databaseEnabled, prisma } from '@/lib/prisma';
import {
  emptyPassport,
  parseSection,
  parseStoredPassport,
  POINT_REASON,
  sectionHasContent,
  shouldAwardPoint,
  valueHasContent,
  type PassportData,
  type PassportSection,
  type SectionValue,
} from '@/lib/member-passport-data';

export type PassportView = {
  data: PassportData;
  points: number;
  dbReady: boolean;
  hasApprovedStats: boolean;
};

export type PassportSaveResult =
  | { ok: true; points: number; awarded: boolean; value: SectionValue }
  | { ok: false };

function columnData(section: PassportSection, value: SectionValue): Prisma.MemberPassportUncheckedUpdateInput {
  const json = value as Prisma.InputJsonValue;
  switch (section) {
    case 'matches':
      return { matches: json };
    case 'schools':
      return { schools: json };
    case 'coach':
      return { coachCert: json };
    case 'referee':
      return { refereeCert: json };
    case 'basketball':
      return { basketballSelf: json };
    case 'athletic':
      return { athleticSelf: json };
    default:
      return {};
  }
}

function errorCode(error: unknown): string {
  if (typeof error === 'object' && error && 'code' in error) {
    return String((error as { code?: unknown }).code ?? 'error');
  }
  return 'error';
}

export async function loadMemberPassportView(memberId: string): Promise<PassportView> {
  const empty: PassportView = {
    data: emptyPassport(),
    points: 0,
    dbReady: false,
    hasApprovedStats: false,
  };
  if (!databaseEnabled() || !memberId) return empty;
  try {
    const [row, sum, approved] = await Promise.all([
      prisma.memberPassport.findUnique({ where: { memberId } }),
      prisma.pointLedger.aggregate({ where: { memberId }, _sum: { delta: true } }),
      prisma.playerLink.findFirst({
        where: { memberId, status: 'approved' },
        select: { id: true },
      }),
    ]);
    return {
      data: row ? parseStoredPassport(row) : emptyPassport(),
      points: sum._sum.delta ?? 0,
      dbReady: true,
      hasApprovedStats: Boolean(approved),
    };
  } catch (error) {
    console.error('passport load failed', errorCode(error));
    return empty;
  }
}

export async function saveOwnPassportSection(
  memberId: string,
  section: PassportSection,
  payload: unknown
): Promise<PassportSaveResult> {
  if (!databaseEnabled() || !memberId) return { ok: false };
  const value = parseSection(section, payload);
  if (!value) return { ok: false };
  const reason = POINT_REASON[section];
  try {
    return await prisma.$transaction(async (tx) => {
      const prev = await tx.memberPassport.findUnique({ where: { memberId } });
      const previous = prev ? parseStoredPassport(prev) : emptyPassport();
      const already = await tx.pointLedger.findFirst({
        where: { memberId, reason },
        select: { id: true },
      });
      const awarded = shouldAwardPoint(
        !sectionHasContent(section, previous),
        valueHasContent(section, value),
        Boolean(already)
      );
      const data = columnData(section, value);
      await tx.memberPassport.upsert({
        where: { memberId },
        create: { memberId, ...data } as Prisma.MemberPassportUncheckedCreateInput,
        update: data,
      });
      if (awarded) {
        await tx.pointLedger.create({
          data: { memberId, delta: 1, reason },
        });
      }
      const sum = await tx.pointLedger.aggregate({
        where: { memberId },
        _sum: { delta: true },
      });
      return { ok: true as const, points: sum._sum.delta ?? 0, awarded, value };
    });
  } catch (error) {
    console.error('passport save failed', errorCode(error));
    return { ok: false };
  }
}
