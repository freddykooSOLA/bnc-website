/**
 * Seed BNC-016 3x3 charity competition row (local/dev DB only).
 * Run: npx tsx scripts/seed-bnc016.ts
 */
import { PrismaClient } from '@prisma/client';
import { getCompetition } from '../lib/competitions';
import { competitionFeeLabel } from '../lib/competitions';

const SLUG = '3x3-charity-2026';

function maskDatabaseUrl(raw: string): string {
  try {
    const url = new URL(raw);
    return `${url.protocol}//${url.hostname}:${url.port || 'default'}/${url.pathname.replace(/^\//, '')}`;
  } catch {
    return '(unparseable DATABASE_URL)';
  }
}

function assertLocalDevDatabase(raw: string | undefined): string {
  if (!raw?.trim()) {
    console.error('DATABASE_URL is not set. Aborting seed.');
    process.exit(1);
  }
  const masked = maskDatabaseUrl(raw);
  console.log('DATABASE_URL (masked):', masked);

  const host = (() => {
    try {
      return new URL(raw).hostname.toLowerCase();
    } catch {
      return '';
    }
  })();

  const productionPatterns = [
    'prod',
    'production',
    'vercel',
    'neon.tech',
    'supabase.co',
    'railway.app',
    'render.com',
  ];
  if (productionPatterns.some((p) => host.includes(p))) {
    console.error('Refusing seed: host looks like production:', host);
    process.exit(2);
  }

  if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
    console.error('Refusing seed: VERCEL or NODE_ENV=production');
    process.exit(2);
  }

  return raw;
}

async function main() {
  const databaseUrl = assertLocalDevDatabase(process.env.DATABASE_URL);
  const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  const meta = getCompetition(SLUG);
  if (!meta) {
    console.error('Missing static competition config for', SLUG);
    process.exit(1);
  }

  const feeNote = competitionFeeLabel(meta, 'zh-hk');
  const row = await prisma.competition.upsert({
    where: { slug: SLUG },
    create: {
      slug: SLUG,
      title: meta.title['zh-hk'],
      category: meta.category['zh-hk'],
      registerBy: new Date(`${meta.registerBy}T23:59:59+08:00`),
      rosterBy: new Date(`${meta.rosterBy}T23:59:59+08:00`),
      feeNote,
      rosterMin: meta.rosterMin ?? null,
      rosterMax: meta.rosterMax ?? null,
      capacity: meta.capacity ?? null,
    },
    update: {
      title: meta.title['zh-hk'],
      category: meta.category['zh-hk'],
      registerBy: new Date(`${meta.registerBy}T23:59:59+08:00`),
      rosterBy: new Date(`${meta.rosterBy}T23:59:59+08:00`),
      feeNote,
      rosterMin: meta.rosterMin ?? null,
      rosterMax: meta.rosterMax ?? null,
      capacity: meta.capacity ?? null,
    },
  });

  console.log('Seeded competition:', row.id, row.slug, `(capacity ${row.capacity}, roster ${row.rosterMin}-${row.rosterMax})`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});