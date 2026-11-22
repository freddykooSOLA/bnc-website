'use client';

import { useMemo, useState } from 'react';
import type { Lang } from '@/types';
import type { Competition } from '@/lib/competitions';

const DECLARATIONS_OPEN: Record<Lang, string[]> = {
  'zh-hk': [
    '本隊確認所有隊員均非 2025-26 或 2026-27 年度甲一、甲二註冊球員。',
    '本隊確認報名資料屬實並符合參加資格；虛報或棄權不獲退費。',
    '本隊願意服從大會抽籤結果。',
    '本隊願遵守 FIBA 3x3 及大會規則，並於出賽前提交證件正本供核對。',
    '本隊所有隊員健康及體能良好，適宜參加活動；主辦機構不負疏忽傷亡責任。',
  ],
  'zh-cn': [
    '本队确认所有队员均非 2025-26 或 2026-27 年度甲一、甲二注册球员。',
    '本队确认报名资料属实并符合参加资格；虚报或弃权不获退费。',
    '本队愿意服从大会抽签结果。',
    '本队愿遵守 FIBA 3x3 及大会规则，并于出赛前提交证件正本供核对。',
    '本队所有队员健康及体能良好，适宜参加活动；主办机构不负疏忽伤亡责任。',
  ],
  en: [
    'No player is registered in HK Div 1 or 2 for 2025-26 or 2026-27.',
    'All information is true and meets eligibility; false entries forfeit fees.',
    'We accept the draw results.',
    'We accept FIBA 3×3 and event rules and will present ID at check-in.',
    'Players are fit to participate; the organiser is not liable for negligence or injury.',
  ],
};

const DECLARATIONS: Record<Lang, string[]> = {
  'zh-hk': [
    '本隊確認所有隊員均屬本銀行職員。',
    '本隊確認報名資料屬實並符合參加資格；虛報或棄權不獲退費。',
    '本隊願意服從大會抽籤結果。',
    '本隊願遵守賽會規則並於出賽前提交證件正本供核對。',
    '本隊所有隊員健康及體能良好，適宜參加活動；主辦機構不負疏忽傷亡責任。',
  ],
  'zh-cn': [
    '本队确认所有队员均属本银行职员。',
    '本队确认报名资料属实并符合参加资格；虚报或弃权不获退费。',
    '本队愿意服从大会抽签结果。',
    '本队愿遵守赛会规则并于出赛前提交证件正本供核对。',
    '本队所有队员健康及体能良好，适宜参加活动；主办机构不负疏忽伤亡责任。',
  ],
  en: [
    'All players are staff of our member bank.',
    'All information is true and meets eligibility; false entries forfeit fees.',
    'We accept the draw results.',
    'We accept rules and will present ID at check-in.',
    'Players are fit to participate; the organiser is not liable for negligence or injury.',
  ],
};

const UI: Record<Lang, Record<string, string>> = {
  'zh-hk': {
    bank: '銀行',
    jersey1: '球衣顏色 (1)',
    jersey2: '球衣顏色 (2)',
    leaderZh: '領隊姓名（中文）',
    leaderEn: '領隊姓名（英文）',
    leaderId: '身份證明文件（英文字母＋首四位）',
    email: '電郵地址',
    mobile: '手提電話',
    emergency: '緊急聯絡電話',
    players: '球員名單（5–20 人，編號 1 為隊長）',
    nameZh: '中文姓名',
    nameEn: '英文姓名',
    idPartial: '身份證首四位',
    staffId: '銀行職員證號碼（選填）',
    jerseyNo: '球衣號碼',
    addPlayer: '新增球員',
    declTitle: '領隊聲明書',
    declBank: '銀行名稱（聲明）',
    declSign: '領隊簽署姓名',
    submit: '提交報名',
    submitting: '提交中…',
    successRef: '參考編號',
    successPay: '繳費方法',
    validation: '請檢查標示欄位。',
    offline: '網上報名暫未開放，請下載表格電郵 superlearninghkltd@gmail.com',
    closed: '報名已截止。',
    duplicate: '您已為此比賽提交過球隊報名。',
    teamName: '隊伍名稱',
    capacityFull: '已額滿，可登記後備。',
    waitlistOk: '你已成功登記後備，參考編號如下。',
  },
  'zh-cn': {
    bank: '银行',
    jersey1: '球衣颜色 (1)',
    jersey2: '球衣颜色 (2)',
    leaderZh: '领队姓名（中文）',
    leaderEn: '领队姓名（英文）',
    leaderId: '身份证明文件（英文字母＋首四位）',
    email: '电邮地址',
    mobile: '手提电话',
    emergency: '紧急联络电话',
    players: '球员名单（5–20 人，编号 1 为队长）',
    nameZh: '中文姓名',
    nameEn: '英文姓名',
    idPartial: '身份证首四位',
    staffId: '银行职员证号码（选填）',
    jerseyNo: '球衣号码',
    addPlayer: '新增球员',
    declTitle: '领队声明书',
    declBank: '银行名称（声明）',
    declSign: '领队签署姓名',
    submit: '提交报名',
    submitting: '提交中…',
    successRef: '参考编号',
    successPay: '缴费方法',
    validation: '请检查标示栏位。',
    offline: '网上报名暂未开放，请下载表格电邮 superlearninghkltd@gmail.com',
    closed: '报名已截止。',
    duplicate: '您已为此比赛提交过球队报名。',
    teamName: '队伍名称',
    capacityFull: '已额满，可登记后备。',
    waitlistOk: '你已成功登记后备，参考编号如下。',
  },
  en: {
    bank: 'Bank',
    jersey1: 'Jersey colour (1)',
    jersey2: 'Jersey colour (2)',
    leaderZh: 'Leader name (Chinese)',
    leaderEn: 'Leader name (English)',
    leaderId: 'HKID prefix (letters + first 4 digits)',
    email: 'Email',
    mobile: 'Mobile',
    emergency: 'Emergency contact',
    players: 'Roster (5–20 players; #1 is captain)',
    nameZh: 'Name (Chinese)',
    nameEn: 'Name (English)',
    idPartial: 'HKID prefix',
    staffId: 'Staff card no. (optional)',
    jerseyNo: 'Jersey no.',
    addPlayer: 'Add player',
    declTitle: 'Leader declaration',
    declBank: 'Bank name (declaration)',
    declSign: 'Leader sign-off name',
    submit: 'Submit entry',
    submitting: 'Submitting…',
    successRef: 'Reference',
    successPay: 'Payment',
    validation: 'Please fix the highlighted fields.',
    offline: 'Online registration is not open yet. Email superlearninghkltd@gmail.com with the downloaded form.',
    closed: 'Registration has closed.',
    duplicate: 'You have already submitted a team entry for this competition.',
    teamName: 'Team name',
    capacityFull: 'Division full — you may join the reserve list.',
    waitlistOk: 'You are on the reserve list. Reference:',
  },
};

type PlayerDraft = {
  number: number;
  nameZh: string;
  nameEn: string;
  idPartial: string;
  staffId: string;
  jerseyNumber: string;
};

function emptyPlayers(count: number): PlayerDraft[] {
  return Array.from({ length: count }, (_, i) => ({
    number: i + 1,
    nameZh: '',
    nameEn: '',
    idPartial: '',
    staffId: '',
    jerseyNumber: String(i + 1 === 1 ? 4 : ''),
  }));
}

export default function TeamEntryRegisterForm({
  lang,
  slug,
  competition,
  offline,
  capacityFull = false,
}: {
  lang: Lang;
  slug: string;
  competition: Competition;
  offline: boolean;
  capacityFull?: boolean;
}) {
  const open = competition.entryProfile === 'open';
  const rosterMin = competition.rosterMin ?? 5;
  const rosterMax = competition.rosterMax ?? 20;
  const ui = UI[lang];
  const declLines = open ? DECLARATIONS_OPEN[lang] : DECLARATIONS[lang];
  const bankLabel = open ? ui.teamName : ui.bank;
  const playersLabel = open
    ? {
        'zh-hk': `球員名單（${rosterMin}–${rosterMax} 人，編號 1 為隊長）`,
        'zh-cn': `球员名单（${rosterMin}–${rosterMax} 人，编号 1 为队长）`,
        en: `Roster (${rosterMin}–${rosterMax} players; #1 is captain)`,
      }[lang]
    : ui.players;
  const [players, setPlayers] = useState<PlayerDraft[]>(() => emptyPlayers(rosterMin));
  const [declarations, setDeclarations] = useState<boolean[]>([false, false, false, false, false]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ref: string; paymentNote: string; waitlist: boolean } | null>(
    null
  );
  const [form, setForm] = useState({
    division: competition.category[lang],
    bank: '',
    jerseyColor1: '',
    jerseyColor2: '',
    leaderNameZh: '',
    leaderNameEn: '',
    leaderIdPartial: '',
    leaderEmail: '',
    leaderMobile: '',
    leaderEmergency: '',
    declarationBank: '',
    declarationSigned: '',
  });

  const errorClass = (key: string) => (fieldErrors[key] ? 'border-red-500' : '');

  const updateForm = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updatePlayer = (index: number, key: keyof PlayerDraft, value: string) => {
    setPlayers((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [key]: value } : p))
    );
  };

  const addPlayer = () => {
    if (players.length >= rosterMax) return;
    setPlayers((prev) => [
      ...prev,
      {
        number: prev.length + 1,
        nameZh: '',
        nameEn: '',
        idPartial: '',
        staffId: '',
        jerseyNumber: '',
      },
    ]);
  };

  const payload = useMemo(
    () => ({
      ...form,
      leaderIdPartial: form.leaderIdPartial.toUpperCase(),
      declarations,
      players: players
        .filter((p) => p.nameZh.trim() || p.nameEn.trim())
        .map((p) => ({
          number: p.number,
          nameZh: p.nameZh.trim(),
          nameEn: p.nameEn.trim(),
          idPartial: p.idPartial.trim().toUpperCase(),
          staffId: p.staffId.trim() || undefined,
          jerseyNumber: Number.parseInt(p.jerseyNumber, 10),
        })),
    }),
    [form, declarations, players]
  );

  if (offline) {
    return <p className="card text-sm text-red-600">{ui.offline}</p>;
  }

  if (result) {
    return (
      <div className="card space-y-3 text-sm">
        {result.waitlist ? <p className="text-primary font-medium">{ui.waitlistOk}</p> : null}
        <p className="font-medium text-primary">
          {ui.successRef}：{result.ref}
        </p>
        <p>
          {ui.successPay}：{result.paymentNote}
        </p>
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setFieldErrors({});
    try {
      const res = await fetch(`/api/competitions/${slug}/entries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ref?: string;
        paymentNote?: string;
        waitlist?: boolean;
        fields?: Record<string, string>;
        error?: string;
      };
      if (!res.ok) {
        if (res.status === 409 && data.error === 'closed') {
          setFieldErrors({ form: ui.closed });
          return;
        }
        if (res.status === 409 && data.error === 'duplicate') {
          setFieldErrors({ form: ui.duplicate });
          return;
        }
        if (data.fields) setFieldErrors(data.fields);
        else setFieldErrors({ form: ui.validation });
        return;
      }
      if (data.ref) {
        setResult({
          ref: data.ref,
          paymentNote: data.paymentNote || competition.chequePayee[lang],
          waitlist: Boolean(data.waitlist),
        });
      }
    } catch {
      setFieldErrors({ form: ui.validation });
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {capacityFull ? (
        <p className="card text-sm text-primary font-medium" role="status">
          {ui.capacityFull}
        </p>
      ) : null}
      {fieldErrors.form ? <p className="text-sm text-red-600">{fieldErrors.form}</p> : null}
      <input type="hidden" name="division" value={form.division} />

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label={bankLabel} error={fieldErrors.bank}>
          <input className={`input-field w-full ${errorClass('bank')}`} value={form.bank} onChange={(e) => updateForm('bank', e.target.value)} required />
        </Field>
        <Field label={competition.category[lang]}>
          <input className="input-field w-full bg-gray-50" readOnly value={form.division} />
        </Field>
        <Field label={ui.jersey1} error={fieldErrors.jerseyColor1}>
          <input className={`input-field w-full ${errorClass('jerseyColor1')}`} value={form.jerseyColor1} onChange={(e) => updateForm('jerseyColor1', e.target.value)} required />
        </Field>
        <Field label={ui.jersey2} error={fieldErrors.jerseyColor2}>
          <input className={`input-field w-full ${errorClass('jerseyColor2')}`} value={form.jerseyColor2} onChange={(e) => updateForm('jerseyColor2', e.target.value)} required />
        </Field>
      </div>

      <div className="card space-y-4">
        <Field label={ui.leaderZh} error={fieldErrors.leaderNameZh}>
          <input className={`input-field w-full ${errorClass('leaderNameZh')}`} value={form.leaderNameZh} onChange={(e) => updateForm('leaderNameZh', e.target.value)} required />
        </Field>
        <Field label={ui.leaderEn} error={fieldErrors.leaderNameEn}>
          <input className={`input-field w-full ${errorClass('leaderNameEn')}`} value={form.leaderNameEn} onChange={(e) => updateForm('leaderNameEn', e.target.value)} required />
        </Field>
        <Field label={ui.leaderId} error={fieldErrors.leaderIdPartial}>
          <input className={`input-field w-full uppercase ${errorClass('leaderIdPartial')}`} value={form.leaderIdPartial} onChange={(e) => updateForm('leaderIdPartial', e.target.value)} required pattern="[A-Za-z]{1,2}[0-9]{4}" />
        </Field>
        <Field label={ui.email} error={fieldErrors.leaderEmail}>
          <input className={`input-field w-full ${errorClass('leaderEmail')}`} type="email" value={form.leaderEmail} onChange={(e) => updateForm('leaderEmail', e.target.value)} required />
        </Field>
        <Field label={ui.mobile} error={fieldErrors.leaderMobile}>
          <input className={`input-field w-full ${errorClass('leaderMobile')}`} value={form.leaderMobile} onChange={(e) => updateForm('leaderMobile', e.target.value)} required />
        </Field>
        <Field label={ui.emergency} error={fieldErrors.leaderEmergency}>
          <input className={`input-field w-full ${errorClass('leaderEmergency')}`} value={form.leaderEmergency} onChange={(e) => updateForm('leaderEmergency', e.target.value)} required />
        </Field>
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-primary">{playersLabel}</h2>
        {fieldErrors.players ? <p className="text-sm text-red-600">{ui.validation}</p> : null}
        {players.map((p, index) => (
          <div key={p.number} className="card grid sm:grid-cols-2 gap-3 text-sm">
            <p className="sm:col-span-2 font-medium text-gray-600">#{p.number}{p.number === 1 ? ' (C)' : ''}</p>
            <Field label={ui.nameZh}>
              <input className="input-field w-full" value={p.nameZh} onChange={(e) => updatePlayer(index, 'nameZh', e.target.value)} />
            </Field>
            <Field label={ui.nameEn}>
              <input className="input-field w-full" value={p.nameEn} onChange={(e) => updatePlayer(index, 'nameEn', e.target.value)} />
            </Field>
            <Field label={ui.idPartial} error={fieldErrors[`players.${index}.idPartial`]}>
              <input className={`input-field w-full uppercase ${errorClass(`players.${index}.idPartial`)}`} value={p.idPartial} onChange={(e) => updatePlayer(index, 'idPartial', e.target.value)} />
            </Field>
            <Field label={ui.staffId}>
              <input className="input-field w-full" value={p.staffId} onChange={(e) => updatePlayer(index, 'staffId', e.target.value)} />
            </Field>
            <Field label={ui.jerseyNo} error={fieldErrors[`players.${index}.jerseyNumber`]}>
              <input className={`input-field w-full ${errorClass(`players.${index}.jerseyNumber`)}`} inputMode="numeric" value={p.jerseyNumber} onChange={(e) => updatePlayer(index, 'jerseyNumber', e.target.value)} />
            </Field>
          </div>
        ))}
        {players.length < rosterMax ? (
          <button type="button" className="text-sm text-orange" onClick={addPlayer}>
            + {ui.addPlayer}
          </button>
        ) : null}
      </section>

      <section className="card space-y-3">
        <h2 className="font-heading text-lg font-bold text-primary">{ui.declTitle}</h2>
        {declLines.map((line, i) => (
          <label key={line.slice(0, 16)} className="flex gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={declarations[i]}
              onChange={(e) => {
                setDeclarations((prev) => {
                  const next = [...prev];
                  next[i] = e.target.checked;
                  return next;
                });
              }}
            />
            <span>{line}</span>
          </label>
        ))}
        {fieldErrors.declarations ? <p className="text-sm text-red-600">{ui.validation}</p> : null}
        <Field label={ui.declBank} error={fieldErrors.declarationBank}>
          <input className={`input-field w-full ${errorClass('declarationBank')}`} value={form.declarationBank} onChange={(e) => updateForm('declarationBank', e.target.value)} required />
        </Field>
        <Field label={ui.declSign} error={fieldErrors.declarationSigned}>
          <input className={`input-field w-full ${errorClass('declarationSigned')}`} value={form.declarationSigned} onChange={(e) => updateForm('declarationSigned', e.target.value)} required />
        </Field>
      </section>

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? ui.submitting : ui.submit}
      </button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium text-primary">{label}</span>
      {children}
      {error ? <span className="text-xs text-red-600" role="alert">!</span> : null}
    </label>
  );
}
