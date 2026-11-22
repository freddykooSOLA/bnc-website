import type { Competition } from '@/lib/competitions';
import { competitionFeeLabel } from '@/lib/competitions';
import { databaseEnabled, prisma } from '@/lib/prisma';

export async function countCompetitionSubmittedEntries(competitionSlug: string): Promise<number> {
  if (!databaseEnabled()) return 0;
  const competition = await prisma.competition.findUnique({
    where: { slug: competitionSlug },
    select: { id: true },
  });
  if (!competition) return 0;
  return prisma.teamEntry.count({
    where: { competitionId: competition.id, status: 'submitted' },
  });
}

export function competitionIsAtCapacity(competition: Competition, submittedCount: number): boolean {
  if (competition.capacity == null || competition.capacity <= 0) return false;
  return submittedCount >= competition.capacity;
}

export function isCompetitionRegistrationOpen(competition: Competition): boolean {
  const closeAt = new Date(`${competition.registerBy}T23:59:59+08:00`);
  return Date.now() <= closeAt.getTime();
}

export async function leaderHasCompetitionEntry(
  competitionSlug: string,
  memberId: string
): Promise<boolean> {
  if (!databaseEnabled()) return false;
  const competition = await prisma.competition.findUnique({
    where: { slug: competitionSlug },
  });
  if (!competition) return false;
  const existing = await prisma.teamEntry.findFirst({
    where: {
      competitionId: competition.id,
      team: { createdById: memberId },
    },
    select: { id: true },
  });
  return Boolean(existing);
}