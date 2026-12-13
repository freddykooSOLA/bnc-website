/** Personal athletic axes + NSCA / draft-style test notes for passport UI. */

export type AthleticAxis =
  | "strength"
  | "speed"
  | "jump"
  | "agility"
  | "endurance"
  | "power";

export const ATHLETIC_AXES: AthleticAxis[] = [
  "strength",
  "speed",
  "jump",
  "agility",
  "endurance",
  "power",
];

export const ATHLETIC_LABEL: Record<
  AthleticAxis,
  Record<"zh-hk" | "zh-cn" | "en", string>
> = {
  strength: { "zh-hk": "力量", "zh-cn": "力量", en: "Strength" },
  speed: { "zh-hk": "速度", "zh-cn": "速度", en: "Speed" },
  jump: { "zh-hk": "彈跳", "zh-cn": "弹跳", en: "Jump" },
  agility: { "zh-hk": "敏捷", "zh-cn": "敏捷", en: "Agility" },
  endurance: { "zh-hk": "耐力", "zh-cn": "耐力", en: "Endurance" },
  power: { "zh-hk": "爆發", "zh-cn": "爆发", en: "Power" },
};

/** Short test references shown under each axis (not required to fill). */
export const ATHLETIC_TEST_NOTE: Record<
  AthleticAxis,
  Record<"zh-hk" | "zh-cn" | "en", string>
> = {
  strength: {
    "zh-hk": "1RM 深蹲／臥推／硬舉；握力；IMTP",
    "zh-cn": "1RM 深蹲／卧推／硬拉；握力；IMTP",
    en: "1RM squat/bench/deadlift; handgrip; IMTP",
  },
  speed: {
    "zh-hk": "10m／20m／40 碼衝刺；飛躍跑",
    "zh-cn": "10m／20m／40 码冲刺；飞跃跑",
    en: "10m/20m/40-yard sprint; flying 10–20m",
  },
  jump: {
    "zh-hk": "垂直跳／CMJ／SJ；立定跳遠",
    "zh-cn": "垂直跳／CMJ／SJ；立定跳远",
    en: "Vertical jump / CMJ / SJ; broad jump",
  },
  agility: {
    "zh-hk": "T-Test；5-10-5；Illinois；Y-Shape",
    "zh-cn": "T-Test；5-10-5；Illinois；Y-Shape",
    en: "T-Test; 5-10-5; Illinois; Y-Shape",
  },
  endurance: {
    "zh-hk": "Yo-Yo IR；Beep Test；Cooper；VO2 Max",
    "zh-cn": "Yo-Yo IR；Beep Test；Cooper；VO2 Max",
    en: "Yo-Yo IR; Beep Test; Cooper; VO2 Max",
  },
  power: {
    "zh-hk": "藥球胸前推擲；Power Clean；Wingate",
    "zh-cn": "药球胸前推掷；Power Clean；Wingate",
    en: "Med-ball throw; Power Clean; Wingate",
  },
};

export type AthleticSelf = Record<AthleticAxis, number>;

export function emptyAthletic(): AthleticSelf {
  return {
    strength: 0,
    speed: 0,
    jump: 0,
    agility: 0,
    endurance: 0,
    power: 0,
  };
}

/** Map legacy passport keys (flexibility / old power-as-strength) into the six axes. */
export function normalizeAthleticRow(row: Record<string, unknown>): AthleticSelf {
  const out = emptyAthletic();
  const num = (v: unknown) => {
    const n = typeof v === "number" ? v : Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  };
  // Legacy passport used power=力量、flexibility=柔韌. New: strength=力量、power=爆發.
  out.strength = num(row.strength ?? row.power);
  out.speed = num(row.speed);
  out.jump = num(row.jump);
  out.agility = num(row.agility);
  out.endurance = num(row.endurance);
  out.power = num(row.explosive ?? row.burst ?? (row.strength != null ? row.power : 0));
  if (row.strength == null) out.power = num(row.explosive ?? row.burst ?? 0);
  return out;
}
