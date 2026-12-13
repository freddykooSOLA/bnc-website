'use client';

import { useState } from 'react';
import Link from 'next/link';
import RadarChart from '@/components/RadarChart';
import { savePassportSection } from '@/app/[lang]/account/passport-actions';
import { RADAR_AXES, RADAR_LABEL } from '@/lib/basketball-radar';
import { ATHLETIC_LABEL, ATHLETIC_TEST_NOTE } from '@/lib/athletic-radar';
import {
  ATHLETIC_AXES,
  PASSPORT_ROW_MAX,
  PASSPORT_TEXT_MAX,
  certHasContent,
  radarHasContent,
  type AthleticSelf,
  type BasketballSelf,
  type CertRow,
  type MatchRow,
  type PassportData,
  type PassportSection,
  type SchoolRow,
} from '@/lib/member-passport-data';
import type { Lang } from '@/types';

const COPY = {
  'zh-hk': {
    points: '積分',
    fill: '填我的成績',
    empty: '尚未填寫',
    save: '儲存',
    saving: '儲存中',
    saveError: '未能儲存，請再試一次',
    saved: '已儲存',
    plus: '積分 +1',
    add: '加一列',
    remove: '刪除',
    matches: '比賽',
    schools: '學界',
    coach: '教練證',
    referee: '裁判證',
    name: '名稱',
    year: '年份',
    result: '結果',
    school: '學校',
    issuer: '發證機構',
    basketball: '籃球能力',
    athletic: '個人體能',
    gameStats: '比賽數據',
  },
  'zh-cn': {
    points: '积分',
    fill: '填我的成绩',
    empty: '尚未填写',
    save: '保存',
    saving: '保存中',
    saveError: '未能保存，请再试一次',
    saved: '已保存',
    plus: '积分 +1',
    add: '加一列',
    remove: '删除',
    matches: '比赛',
    schools: '学界',
    coach: '教练证',
    referee: '裁判证',
    name: '名称',
    year: '年份',
    result: '结果',
    school: '学校',
    issuer: '发证机构',
    basketball: '篮球能力',
    athletic: '个人体能',
    gameStats: '比赛数据',
  },
  en: {
    points: 'Points',
    fill: 'Fill in my record',
    empty: 'Not filled in yet',
    save: 'Save',
    saving: 'Saving',
    saveError: 'Could not save. Try again.',
    saved: 'Saved',
    plus: 'Points +1',
    add: 'Add a row',
    remove: 'Remove',
    matches: 'Matches',
    schools: 'School',
    coach: 'Coach certificate',
    referee: 'Referee certificate',
    name: 'Name',
    year: 'Year',
    result: 'Result',
    school: 'School',
    issuer: 'Issued by',
    basketball: 'Basketball ability',
    athletic: 'Athletic profile',
    gameStats: 'Game stats',
  },
} as const;

type Copy = (typeof COPY)[Lang];
type Note = 'saved' | 'plus' | null;

const FIELD =
  'input-field min-h-11 w-full max-w-full resize-y [overflow-wrap:anywhere]';
const QUIET_BTN =
  'inline-flex min-h-11 items-center justify-center rounded-lg border border-[#d9e4e4] bg-white px-4 text-sm font-semibold text-[#082a2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]';

function digits(value: string): string {
  return value.replace(/\D/g, '').slice(0, 4);
}

function SaveNote({ note, copy }: { note: Note; copy: Copy }) {
  if (!note) return null;
  return (
    <p role="status" className="text-base font-semibold text-[#f7931e]">
      {copy.saved}
      {note === 'plus' ? <span> {copy.plus}</span> : null}
    </p>
  );
}

function SaveButton({
  section,
  pending,
  copy,
  onSave,
}: {
  section: PassportSection;
  pending: PassportSection | null;
  copy: Copy;
  onSave: (section: PassportSection) => void;
}) {
  const busy = pending !== null;
  return (
    <button
      type="button"
      className="btn-secondary min-h-11 justify-center disabled:opacity-60"
      disabled={busy}
      aria-busy={pending === section}
      onClick={() => onSave(section)}
    >
      {pending === section ? copy.saving : copy.save}
    </button>
  );
}

export default function MemberPassportPanel({
  lang,
  name,
  points: initialPoints,
  data,
  hasApprovedStats,
  dbReady,
}: {
  lang: Lang;
  name: string;
  points: number;
  data: PassportData;
  hasApprovedStats: boolean;
  dbReady: boolean;
}) {
  const copy = COPY[lang];
  const [points, setPoints] = useState(initialPoints);
  const [matches, setMatches] = useState<MatchRow[]>(data.matches);
  const [schools, setSchools] = useState<SchoolRow[]>(data.schools);
  const [coach, setCoach] = useState<CertRow>(data.coachCert);
  const [referee, setReferee] = useState<CertRow>(data.refereeCert);
  const [basketball, setBasketball] = useState<BasketballSelf>(data.basketballSelf);
  const [athletic, setAthletic] = useState<AthleticSelf>(data.athleticSelf);
  const [pending, setPending] = useState<PassportSection | null>(null);
  const [formError, setFormError] = useState(!dbReady);
  const [notes, setNotes] = useState<Partial<Record<PassportSection, Note>>>({});

  function payload(section: PassportSection): unknown {
    switch (section) {
      case 'matches':
        return matches;
      case 'schools':
        return schools;
      case 'coach':
        return coach;
      case 'referee':
        return referee;
      case 'basketball':
        return basketball;
      case 'athletic':
        return athletic;
      default:
        return null;
    }
  }

  function applyValue(section: PassportSection, value: unknown) {
    if (section === 'matches') setMatches(value as MatchRow[]);
    if (section === 'schools') setSchools(value as SchoolRow[]);
    if (section === 'coach') setCoach(value as CertRow);
    if (section === 'referee') setReferee(value as CertRow);
    if (section === 'basketball') setBasketball(value as BasketballSelf);
    if (section === 'athletic') setAthletic(value as AthleticSelf);
  }

  async function onSave(section: PassportSection) {
    if (pending) return;
    setPending(section);
    setNotes((current) => ({ ...current, [section]: null }));
    try {
      const result = await savePassportSection(section, payload(section));
      if (!result.ok) {
        setFormError(true);
        return;
      }
      setFormError(false);
      setPoints(result.points);
      applyValue(section, result.value);
      setNotes((current) => ({ ...current, [section]: result.awarded ? 'plus' : 'saved' }));
    } catch {
      setFormError(true);
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-xl font-bold text-primary [overflow-wrap:anywhere]">
        {name}
      </h1>

      <section className="rounded-xl bg-[#082a2c] px-5 py-4 text-white" aria-label={copy.points}>
        <p className="text-lg font-semibold [overflow-wrap:anywhere]">{name}</p>
        <p className="mt-4 text-sm text-gray-400">{copy.points}</p>
        <p className="font-heading text-4xl font-bold leading-none tabular-nums text-[#f7931e]">
          {points}
        </p>
      </section>

      <a href="#passport-form" className="btn-primary min-h-11 w-full justify-center xl:w-auto">
        {copy.fill}
      </a>

      {formError ? (
        <p role="alert" className="text-sm font-medium text-primary">
          {copy.saveError}
        </p>
      ) : null}

      <div
        id="passport-form"
        className="scroll-mt-16 xl:grid xl:grid-cols-2 xl:items-start xl:gap-8"
      >
        <div className="min-w-0 space-y-4">
          <section className="card min-w-0 space-y-3">
            <h2 className="font-heading text-lg font-bold text-primary">{copy.matches}</h2>
            {matches.length === 0 ? <p className="text-sm text-gray-500">{copy.empty}</p> : null}
            {matches.map((row, index) => (
              <div key={`match-${index}`} className="min-w-0 space-y-3 border-t border-gray-100 pt-3">
                <label className="block min-w-0">
                  <span className="mb-1 block text-sm font-medium text-primary">{copy.name}</span>
                  <textarea
                    className={FIELD}
                    rows={2}
                    maxLength={PASSPORT_TEXT_MAX}
                    value={row.name}
                    onChange={(event) =>
                      setMatches((rows) =>
                        rows.map((item, i) =>
                          i === index ? { ...item, name: event.target.value.slice(0, PASSPORT_TEXT_MAX) } : item
                        )
                      )
                    }
                  />
                </label>
                <label className="block min-w-0">
                  <span className="mb-1 block text-sm font-medium text-primary">{copy.year}</span>
                  <input
                    className="input-field min-h-11 w-full max-w-[8rem]"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    value={row.year}
                    onChange={(event) =>
                      setMatches((rows) =>
                        rows.map((item, i) =>
                          i === index ? { ...item, year: digits(event.target.value) } : item
                        )
                      )
                    }
                  />
                </label>
                <label className="block min-w-0">
                  <span className="mb-1 block text-sm font-medium text-primary">{copy.result}</span>
                  <textarea
                    className={FIELD}
                    rows={2}
                    maxLength={PASSPORT_TEXT_MAX}
                    value={row.result}
                    onChange={(event) =>
                      setMatches((rows) =>
                        rows.map((item, i) =>
                          i === index
                            ? { ...item, result: event.target.value.slice(0, PASSPORT_TEXT_MAX) }
                            : item
                        )
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  className={QUIET_BTN}
                  onClick={() => setMatches((rows) => rows.filter((_, i) => i !== index))}
                >
                  {copy.remove}
                </button>
              </div>
            ))}
            {matches.length < PASSPORT_ROW_MAX ? (
              <button
                type="button"
                className={QUIET_BTN}
                onClick={() =>
                  setMatches((rows) => [...rows, { name: '', year: '', result: '' }])
                }
              >
                {copy.add}
              </button>
            ) : null}
            <SaveButton section="matches" pending={pending} copy={copy} onSave={onSave} />
            <SaveNote note={notes.matches ?? null} copy={copy} />
          </section>

          <section className="card min-w-0 space-y-3">
            <h2 className="font-heading text-lg font-bold text-primary">{copy.schools}</h2>
            {schools.length === 0 ? <p className="text-sm text-gray-500">{copy.empty}</p> : null}
            {schools.map((row, index) => (
              <div key={`school-${index}`} className="min-w-0 space-y-3 border-t border-gray-100 pt-3">
                <label className="block min-w-0">
                  <span className="mb-1 block text-sm font-medium text-primary">{copy.school}</span>
                  <textarea
                    className={FIELD}
                    rows={2}
                    maxLength={PASSPORT_TEXT_MAX}
                    value={row.school}
                    onChange={(event) =>
                      setSchools((rows) =>
                        rows.map((item, i) =>
                          i === index
                            ? { ...item, school: event.target.value.slice(0, PASSPORT_TEXT_MAX) }
                            : item
                        )
                      )
                    }
                  />
                </label>
                <label className="block min-w-0">
                  <span className="mb-1 block text-sm font-medium text-primary">{copy.year}</span>
                  <input
                    className="input-field min-h-11 w-full max-w-[8rem]"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    value={row.year}
                    onChange={(event) =>
                      setSchools((rows) =>
                        rows.map((item, i) =>
                          i === index ? { ...item, year: digits(event.target.value) } : item
                        )
                      )
                    }
                  />
                </label>
                <label className="block min-w-0">
                  <span className="mb-1 block text-sm font-medium text-primary">{copy.result}</span>
                  <textarea
                    className={FIELD}
                    rows={2}
                    maxLength={PASSPORT_TEXT_MAX}
                    value={row.result}
                    onChange={(event) =>
                      setSchools((rows) =>
                        rows.map((item, i) =>
                          i === index
                            ? { ...item, result: event.target.value.slice(0, PASSPORT_TEXT_MAX) }
                            : item
                        )
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  className={QUIET_BTN}
                  onClick={() => setSchools((rows) => rows.filter((_, i) => i !== index))}
                >
                  {copy.remove}
                </button>
              </div>
            ))}
            {schools.length < PASSPORT_ROW_MAX ? (
              <button
                type="button"
                className={QUIET_BTN}
                onClick={() =>
                  setSchools((rows) => [...rows, { school: '', year: '', result: '' }])
                }
              >
                {copy.add}
              </button>
            ) : null}
            <SaveButton section="schools" pending={pending} copy={copy} onSave={onSave} />
            <SaveNote note={notes.schools ?? null} copy={copy} />
          </section>

          <CertSection
            title={copy.coach}
            copy={copy}
            value={coach}
            onChange={setCoach}
            section="coach"
            pending={pending}
            note={notes.coach ?? null}
            onSave={onSave}
          />
          <CertSection
            title={copy.referee}
            copy={copy}
            value={referee}
            onChange={setReferee}
            section="referee"
            pending={pending}
            note={notes.referee ?? null}
            onSave={onSave}
          />
        </div>

        <div className="mt-4 min-w-0 space-y-4 xl:mt-0">
          <section className="card min-w-0 space-y-3">
            <h2 className="font-heading text-lg font-bold text-primary">{copy.basketball}</h2>
            {radarHasContent(basketball) ? (
              <div className="mx-auto w-full max-w-[min(100%,375px)] overflow-hidden px-1">
                <RadarChart
                  ariaLabel={copy.basketball}
                  drawPolygon
                  axes={RADAR_AXES.map((axis) => ({
                    key: axis,
                    label: RADAR_LABEL[axis][lang],
                    value: basketball[axis],
                    caption: String(basketball[axis]),
                  }))}
                />
              </div>
            ) : null}
            {hasApprovedStats ? (
              <Link
                href={`/${lang}/account/stats`}
                className="inline-flex min-h-11 items-center text-primary underline"
              >
                {copy.gameStats}
              </Link>
            ) : null}
            {RADAR_AXES.map((axis) => (
              <Slider
                key={axis}
                label={RADAR_LABEL[axis][lang]}
                value={basketball[axis]}
                onChange={(value) => setBasketball((current) => ({ ...current, [axis]: value }))}
              />
            ))}
            <SaveButton section="basketball" pending={pending} copy={copy} onSave={onSave} />
            <SaveNote note={notes.basketball ?? null} copy={copy} />
          </section>

          <section className="card min-w-0 space-y-3">
            <h2 className="font-heading text-lg font-bold text-primary">{copy.athletic}</h2>
            {radarHasContent(athletic) ? (
              <div className="mx-auto w-full max-w-[min(100%,375px)] overflow-hidden px-1">
                <RadarChart
                  ariaLabel={copy.athletic}
                  drawPolygon
                  axes={ATHLETIC_AXES.map((axis) => ({
                    key: axis,
                    label: ATHLETIC_LABEL[axis][lang],
                    value: athletic[axis],
                    caption: String(athletic[axis]),
                  }))}
                />
              </div>
            ) : null}
            {ATHLETIC_AXES.map((axis) => (
              <div key={axis} className="space-y-1">
                <Slider
                  label={ATHLETIC_LABEL[axis][lang]}
                  value={athletic[axis]}
                  onChange={(value) => setAthletic((current) => ({ ...current, [axis]: value }))}
                />
                <p className="text-xs leading-snug text-[#3e5254]">{ATHLETIC_TEST_NOTE[axis][lang]}</p>
              </div>
            ))}
            <SaveButton section="athletic" pending={pending} copy={copy} onSave={onSave} />
            <SaveNote note={notes.athletic ?? null} copy={copy} />
          </section>
        </div>
      </div>
    </div>
  );
}

function CertSection({
  title,
  copy,
  value,
  onChange,
  section,
  pending,
  note,
  onSave,
}: {
  title: string;
  copy: Copy;
  value: CertRow;
  onChange: (value: CertRow) => void;
  section: 'coach' | 'referee';
  pending: PassportSection | null;
  note: Note;
  onSave: (section: PassportSection) => void;
}) {
  return (
    <section className="card min-w-0 space-y-3">
      <h2 className="font-heading text-lg font-bold text-primary">{title}</h2>
      {!certHasContent(value) ? <p className="text-sm text-gray-500">{copy.empty}</p> : null}
      <label className="block min-w-0">
        <span className="mb-1 block text-sm font-medium text-primary">{copy.name}</span>
        <textarea
          className={FIELD}
          rows={2}
          maxLength={PASSPORT_TEXT_MAX}
          value={value.name}
          onChange={(event) =>
            onChange({ ...value, name: event.target.value.slice(0, PASSPORT_TEXT_MAX) })
          }
        />
      </label>
      <label className="block min-w-0">
        <span className="mb-1 block text-sm font-medium text-primary">{copy.issuer}</span>
        <textarea
          className={FIELD}
          rows={2}
          maxLength={PASSPORT_TEXT_MAX}
          value={value.issuer}
          onChange={(event) =>
            onChange({ ...value, issuer: event.target.value.slice(0, PASSPORT_TEXT_MAX) })
          }
        />
      </label>
      <label className="block min-w-0">
        <span className="mb-1 block text-sm font-medium text-primary">{copy.year}</span>
        <input
          className="input-field min-h-11 w-full max-w-[8rem]"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          value={value.year}
          onChange={(event) => onChange({ ...value, year: digits(event.target.value) })}
        />
      </label>
      <SaveButton section={section} pending={pending} copy={copy} onSave={onSave} />
      <SaveNote note={note} copy={copy} />
    </section>
  );
}

function Slider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 flex items-baseline justify-between gap-3 text-sm text-primary">
        <span>{label}</span>
        <span className="tabular-nums text-gray-600">{value}</span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="block h-11 w-full cursor-pointer accent-[#082a2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931e]"
      />
    </label>
  );
}
