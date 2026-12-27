import type { PlayerClassDef, PlayerClassId } from '../types/chess';

export const DEFAULT_PLAYER_CLASS: PlayerClassId = 'tactician';

export const PLAYER_CLASSES: PlayerClassDef[] = [
  {
    id: 'tactician',
    name: 'Học giả cờ',
    englishName: 'Tactician',
    shortDesc: 'Giảm phạt lỗi nhỏ & thưởng ván thắng sạch',
    passiveLine: '-35% phạt lỗi nhẹ · +6 thân mật khi thắng 0 blunder',
    badgeLabel: 'Học giả cờ'
  },
  {
    id: 'empath',
    name: 'Nhà tâm lý',
    englishName: 'Empath',
    shortDesc: 'Tăng thiện cảm hội thoại & dỗ lành cực nhanh',
    passiveLine: '+25% thân mật Lời nói/Hành động · Dỗ rạn nứt chỉ cần 1 câu',
    badgeLabel: 'Nhà tâm lý'
  },
  {
    id: 'mindgamer',
    name: 'Kẻ thao túng',
    englishName: 'Mindgamer',
    shortDesc: 'Đòn tâm lý mạnh & xác suất lật tẩy Bluff',
    passiveLine: '+35% cơ hội lộ Bluff · +5 thân mật khi thắng ván có Bluff',
    badgeLabel: 'Kẻ thao túng'
  },
  {
    id: 'charmer',
    name: 'Lãng khách',
    englishName: 'Charmer',
    shortDesc: 'Tăng điểm cuối ván & dễ gặp sự kiện bất ngờ',
    passiveLine: '+20% thân mật thắng/hòa/tái đấu · +8% tỉ lệ sự kiện',
    badgeLabel: 'Lãng khách'
  },
  {
    id: 'stoic',
    name: 'Người kiên nhẫn',
    englishName: 'Stoic',
    shortDesc: 'Kháng Dỗi/Căng thẳng & giữ nhịp vững vàng',
    passiveLine: '-40% tỉ lệ dính Rạn nứt · Ổn định nhịp trước bot bực bội',
    badgeLabel: 'Kiên nhẫn'
  }
];

export const VALID_PLAYER_CLASS_IDS: Set<PlayerClassId> = new Set(
  PLAYER_CLASSES.map((c) => c.id)
);

export function normalizePlayerClassId(raw: unknown): PlayerClassId {
  if (typeof raw === 'string' && VALID_PLAYER_CLASS_IDS.has(raw as PlayerClassId)) {
    return raw as PlayerClassId;
  }
  return DEFAULT_PLAYER_CLASS;
}

export function getPlayerClassDef(classId?: PlayerClassId | null): PlayerClassDef {
  const safe = normalizePlayerClassId(classId);
  return PLAYER_CLASSES.find((c) => c.id === safe) ?? PLAYER_CLASSES[0];
}

export function applyClassToChatAffection(
  classId: PlayerClassId | undefined,
  baseDelta: number,
  isTauntOrMindgame: boolean
): { delta: number; note?: string } {
  const cls = normalizePlayerClassId(classId);
  if (cls === 'empath' && baseDelta > 0) {
    const boosted = Math.max(baseDelta + 1, Math.round(baseDelta * 1.25));
    return {
      delta: boosted,
      note: 'Nhà tâm lý: +25% thiện cảm'
    };
  }
  if (cls === 'mindgamer' && isTauntOrMindgame && baseDelta < 0) {
    return {
      delta: 0,
      note: 'Kẻ thao túng: Đòn tâm lý không mất thiện cảm'
    };
  }
  if (cls === 'charmer' && baseDelta > 0) {
    return {
      delta: baseDelta,
      note: undefined
    };
  }
  return { delta: baseDelta };
}

export function applyClassToEndGameAffection(
  classId: PlayerClassId | undefined,
  baseDelta: number,
  ctx: {
    outcome: 'win' | 'draw' | 'lose';
    playerBlunderCount: number;
    hadBluff: boolean;
    isRematch: boolean;
  }
): { delta: number; note?: string } {
  const cls = normalizePlayerClassId(classId);
  let delta = baseDelta;
  const notes: string[] = [];

  if (cls === 'tactician' && ctx.outcome === 'win' && ctx.playerBlunderCount === 0) {
    delta += 6;
    notes.push('Học giả cờ: +6 (0 blunder)');
  }
  if (cls === 'mindgamer' && ctx.outcome === 'win' && ctx.hadBluff) {
    delta += 5;
    notes.push('Kẻ thao túng: +5 (phá Bluff)');
  }
  if (cls === 'charmer' && (ctx.outcome === 'win' || ctx.outcome === 'draw' || ctx.isRematch)) {
    const bonus = Math.max(1, Math.round(baseDelta * 0.2));
    delta += bonus;
    notes.push(`Lãng khách: +${bonus} (+20%)`);
  }

  return {
    delta,
    note: notes.length > 0 ? notes.join(' · ') : undefined
  };
}

export function getClassSoothingHealGoal(classId?: PlayerClassId): number {
  return normalizePlayerClassId(classId) === 'empath' ? 1 : 2;
}

export function getClassFracturedResistChance(classId?: PlayerClassId): number {
  return normalizePlayerClassId(classId) === 'stoic' ? 0.4 : 0;
}

export function getClassBluffRevealChance(classId?: PlayerClassId): number {
  const cls = normalizePlayerClassId(classId);
  if (cls === 'mindgamer') return 0.35;
  if (cls === 'tactician') return 0.12;
  return 0;
}

export function getClassEventBoost(classId?: PlayerClassId): number {
  const cls = normalizePlayerClassId(classId);
  if (cls === 'charmer') return 0.08;
  if (cls === 'mindgamer') return 0.05;
  return 0;
}

export function getClassMistakePenaltyFactor(classId?: PlayerClassId): number {
  return normalizePlayerClassId(classId) === 'tactician' ? 0.65 : 1.0;
}

export function getClassMoodTurnMod(
  classId: PlayerClassId | undefined,
  moodType: string
): number {
  const cls = normalizePlayerClassId(classId);
  if (cls === 'stoic' && (moodType === 'annoyed' || moodType === 'hurt')) {
    return -1; // shortens angry/hurt swings
  }
  if (cls === 'charmer' && (moodType === 'hyped' || moodType === 'flustered')) {
    return 1; // prolongs positive/flustered reactions
  }
  return 0;
}

export function getClassTauntImpactMult(classId?: PlayerClassId): number {
  return normalizePlayerClassId(classId) === 'mindgamer' ? 1.35 : 1.0;
}
