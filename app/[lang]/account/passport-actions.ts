'use server';

import { auth } from '@/auth';
import { saveOwnPassportSection } from '@/lib/member-passport';
import { POINT_REASON, type PassportSection } from '@/lib/member-passport-data';

function isSection(value: string): value is PassportSection {
  return Object.prototype.hasOwnProperty.call(POINT_REASON, value);
}

export async function savePassportSection(section: string, payload: unknown) {
  const session = await auth();
  const memberId = session?.user?.id;
  if (!memberId || !isSection(section)) return { ok: false as const };
  return saveOwnPassportSection(memberId, section, payload);
}
