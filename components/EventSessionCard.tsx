import Link from 'next/link';
import type { LeagueEvent } from '@/lib/events-catalog';
import { isRegistrationOpen } from '@/lib/events-catalog';
import { eventAbsoluteUrl, eventInviteText } from '@/lib/event-invite';
import { EVENT_SHEET_COPY } from '@/lib/event-sheet-copy';
import { eventSlipClock, eventSlipStatus } from '@/lib/home-events';
import { eventCapacityLabel } from '@/lib/event-capacity-label';
import { countRegistrationsForEvent } from '@/lib/ledger';
import type { Lang } from '@/types';
import EventSharePanel from '@/components/EventSharePanel';
import EventRegisterForm from '@/components/EventRegisterForm';
import EventPaymentInstructions from '@/components/EventPaymentInstructions';

function formatCloses(iso: string) {
  return iso.slice(0, 16).replace('T', ' ');
}

export default async function EventSessionCard({
  lang,
  event,
  mode,
}: {
  lang: Lang;
  event: LeagueEvent;
  mode: 'list' | 'detail';
}) {
  const sheet = EVENT_SHEET_COPY[lang];
  const clock = eventSlipClock(event.startsAt);
  const registered = await countRegistrationsForEvent(event.slug);
  const capacityLabel = eventCapacityLabel(event, registered, lang);
  const status = await eventSlipStatus(event, lang);
  const registrationOpen = status.open;
  const url = eventAbsoluteUrl(lang, event.slug);
  const inviteText = eventInviteText(event, lang, url, capacityLabel);
  const title = event.title[lang];
  const detailHref = `/${lang}/events/${event.slug}`;

  const labelRow = (label: string, value: string) => (
    <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2 text-sm sm:grid-cols-[5rem_minmax(0,1fr)]">
      <span className="font-medium text-[#3e5254]">{label}</span>
      <span className="break-words text-[#082a2c]">{value}</span>
    </div>
  );

  return (
    <article className="rounded-lg border border-[#d9e4e4] bg-white p-4 text-[#082a2c] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
        <div className="shrink-0 border-l-4 border-[#e8a87c] pl-3">
          <p className="font-heading text-3xl font-bold leading-none">{clock.date}</p>
          <p className="mt-2 text-sm text-[#3e5254]">{clock.time}</p>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-xl font-bold leading-snug text-balance">{title}</h2>
          <div className="mt-4 space-y-2">
            {labelRow(sheet.place, event.location[lang])}
            {labelRow(sheet.fee, event.feeNote[lang])}
            {capacityLabel ? labelRow(sheet.spots, capacityLabel) : null}
            {labelRow(sheet.closes, formatCloses(event.registerBy))}
          </div>
          <div className="mt-4">
            {registrationOpen ? (
              mode === 'detail' ? (
                <a
                  href="#register"
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#f7931e] px-5 font-semibold text-[#082a2c] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#f7931e]"
                >
                  {sheet.register}
                </a>
              ) : (
                <Link
                  href={`${detailHref}#register`}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#f7931e] px-5 font-semibold text-[#082a2c] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#f7931e]"
                >
                  {sheet.register}
                </Link>
              )
            ) : mode === 'detail' ? (
              <span className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#d9e4e4] bg-[#f0f4f4] px-5 font-semibold text-[#082a2c]">
                {sheet.view}
              </span>
            ) : (
              <Link
                href={detailHref}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#d9e4e4] bg-[#f0f4f4] px-5 font-semibold text-[#082a2c] hover:border-[#f7931e] focus:outline-none focus:ring-2 focus:ring-[#f7931e]"
              >
                {sheet.view}
              </Link>
            )}
          </div>
          <EventSharePanel lang={lang} url={url} inviteText={inviteText} />
        </div>
      </div>
      {mode === 'detail' && (
        <div id="register" className="mt-8 space-y-6 border-t border-[#d9e4e4] pt-8">
          {event.collectPayment && <EventPaymentInstructions lang={lang} />}
          {registrationOpen ? (
            <EventRegisterForm lang={lang} slug={event.slug} />
          ) : (
            <p className="rounded-lg border border-[#d9e4e4] bg-[#f0f4f4] px-4 py-3 text-sm text-[#3e5254]">
              {!isRegistrationOpen(event) ? sheet.closed : sheet.full}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
