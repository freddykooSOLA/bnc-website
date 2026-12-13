import { RADAR_AXES, type RadarAxis } from '@/lib/basketball-radar';
import {
  ATHLETIC_AXES,
  emptyAthletic,
  normalizeAthleticRow,
  type AthleticAxis,
  type AthleticSelf,
} from '@/lib/athletic-radar';

export { ATHLETIC_AXES, emptyAthletic };
export type { AthleticAxis, AthleticSelf };

export const PASSPORT_TEXT_MAX = 80;
export const PASSPORT_ROW_MAX = 20;

export const POINT_REASON = {
  matches: 'passport:matches',
  schools: 'passport:school',
  coach: 'passport:coach',
  referee: 'passport:referee',
  basketball: 'passport:basketball',
  athletic: 'passport:athletic',
} as const;

export type PassportSection = keyof typeof POINT_REASON;

export type MatchRow = { name: string; year: string; result: string };
export type SchoolRow = { school: string; year: string; result: string };
export type CertRow = { name: string; issuer: string; year: string };
export type BasketballSelf = Record<RadarAxis, number>;

export type PassportData = {
  matches: MatchRow[];
  schools: SchoolRow[];
  coachCert: CertRow;
  refereeCert: CertRow;
  basketballSelf: BasketballSelf;
  athleticSelf: AthleticSelf;
};

export type SectionValue =
  | MatchRow[]
  | SchoolRow[]
  | CertRow
  | BasketballSelf
  | AthleticSelf;

export function emptyCert(): CertRow {
  return { name: '', issuer: '', year: '' };
}

export function emptyBasketball(): BasketballSelf {
  return { PTS: 0, REB: 0, AST: 0, STL: 0, BLK: 0, '3PM': 0 };
}

export function emptyPassport(): PassportData {
  return {
    matches: [],
    schools: [],
    coachCert: emptyCert(),
    refereeCert: emptyCert(),
    basketballSelf: emptyBasketball(),
    athleticSelf: emptyAthletic(),
  };
}

export function clipText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, PASSPORT_TEXT_MAX);
}

export function clampScore(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function readYear(value: unknown): { ok: true; year: string } | { ok: false } {
  const year = clipText(value);
  if (!year) return { ok: true, year: '' };
  if (!/^\d{4}$/.test(year)) return { ok: false };
  return { ok: true, year };
}

export function parseMatches(input: unknown): MatchRow[] | null {
  if (!Array.isArray(input) || input.length > PASSPORT_ROW_MAX) return null;
  const rows: MatchRow[] = [];
  for (const item of input) {
    if (!item || typeof item !== 'object') return null;
    const row = item as Record<string, unknown>;
    const name = clipText(row.name);
    const result = clipText(row.result);
    const year = readYear(row.year);
    if (!year.ok) return null;
    if (!name && !result && !year.year) continue;
    rows.push({ name, year: year.year, result });
  }
  return rows;
}

export function parseSchools(input: unknown): SchoolRow[] | null {
  if (!Array.isArray(input) || input.length > PASSPORT_ROW_MAX) return null;
  const rows: SchoolRow[] = [];
  for (const item of input) {
    if (!item || typeof item !== 'object') return null;
    const row = item as Record<string, unknown>;
    const school = clipText(row.school);
    const result = clipText(row.result);
    const year = readYear(row.year);
    if (!year.ok) return null;
    if (!school && !result && !year.year) continue;
    rows.push({ school, year: year.year, result });
  }
  return rows;
}

export function parseCert(input: unknown): CertRow | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const row = input as Record<string, unknown>;
  const year = readYear(row.year);
  if (!year.ok) return null;
  return {
    name: clipText(row.name),
    issuer: clipText(row.issuer),
    year: year.year,
  };
}

export function parseBasketball(input: unknown): BasketballSelf | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const row = input as Record<string, unknown>;
  const out = emptyBasketball();
  for (const axis of RADAR_AXES) out[axis] = clampScore(row[axis]);
  return out;
}

export function parseAthletic(input: unknown): AthleticSelf | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  return normalizeAthleticRow(input as Record<string, unknown>);
}

export function parseSection(section: PassportSection, input: unknown): SectionValue | null {
  switch (section) {
    case 'matches':
      return parseMatches(input);
    case 'schools':
      return parseSchools(input);
    case 'coach':
    case 'referee':
      return parseCert(input);
    case 'basketball':
      return parseBasketball(input);
    case 'athletic':
      return parseAthletic(input);
    default:
      return null;
  }
}

export function parseStoredPassport(row: {
  matches: unknown;
  schools: unknown;
  coachCert: unknown;
  refereeCert: unknown;
  basketballSelf: unknown;
  athleticSelf: unknown;
}): PassportData {
  return {
    matches: parseMatches(row.matches) ?? [],
    schools: parseSchools(row.schools) ?? [],
    coachCert: parseCert(row.coachCert) ?? emptyCert(),
    refereeCert: parseCert(row.refereeCert) ?? emptyCert(),
    basketballSelf: parseBasketball(row.basketballSelf) ?? emptyBasketball(),
    athleticSelf: parseAthletic(row.athleticSelf) ?? emptyAthletic(),
  };
}

export function certHasContent(cert: CertRow): boolean {
  return Boolean(cert.name || cert.issuer || cert.year);
}

export function radarHasContent(values: Record<string, number>): boolean {
  return Object.values(values).some((n) => n > 0);
}

export function sectionHasContent(section: PassportSection, data: PassportData): boolean {
  switch (section) {
    case 'matches':
      return data.matches.some((row) => row.name || row.year || row.result);
    case 'schools':
      return data.schools.some((row) => row.school || row.year || row.result);
    case 'coach':
      return certHasContent(data.coachCert);
    case 'referee':
      return certHasContent(data.refereeCert);
    case 'basketball':
      return radarHasContent(data.basketballSelf);
    case 'athletic':
      return radarHasContent(data.athleticSelf);
    default:
      return false;
  }
}

export function valueHasContent(section: PassportSection, value: SectionValue): boolean {
  switch (section) {
    case 'matches':
      return (value as MatchRow[]).some((row) => row.name || row.year || row.result);
    case 'schools':
      return (value as SchoolRow[]).some((row) => row.school || row.year || row.result);
    case 'coach':
    case 'referee':
      return certHasContent(value as CertRow);
    case 'basketball':
      return radarHasContent(value as BasketballSelf);
    case 'athletic':
      return radarHasContent(value as AthleticSelf);
    default:
      return false;
  }
}

/** First empty-to-filled save of a section awards one point. A later save does not. */
export function shouldAwardPoint(
  wasEmpty: boolean,
  nowHas: boolean,
  alreadyAwarded: boolean
): boolean {
  return wasEmpty && nowHas && !alreadyAwarded;
}
