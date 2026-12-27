import type {
  AIModifiers,
  ActiveMidGameEvent,
  AiPaceMode,
  BluffMoveInfo,
  BluffZone,
  BotMoodState,
  BotMoodType,
  ChatDialogues,
  ChatIntent,
  ConquestDifficulty,
  DifficultyConfig,
  FracturedState,
  FracturedStateType,
  LastMatchOutcome,
  MidGameEventDef,
  RelationshipMilestone,
  RematchMode,
  SquareTexture,
  WaifuCharacter,
  WaifuProgress
} from '../types/chess';

export const CONQUEST_DIFFICULTIES: DifficultyConfig[] = [
  {
    id: 'easy',
    label: 'Dễ thở',
    shortDesc: 'Thân mật ×0.7 · Sự kiện +0%',
    affectionMult: 0.7,
    eloDelta: 0,
    blunderMult: 1.0,
    eventChanceBonus: 0
  },
  {
    id: 'standard',
    label: 'Tiêu chuẩn',
    shortDesc: 'Thân mật ×1.0 · Sự kiện +3%',
    affectionMult: 1.0,
    eloDelta: 0,
    blunderMult: 1.0,
    eventChanceBonus: 0.03
  },
  {
    id: 'pressure',
    label: 'Áp lực',
    shortDesc: 'Thân mật ×1.4 · Sự kiện +6%',
    affectionMult: 1.4,
    eloDelta: 0,
    blunderMult: 1.0,
    eventChanceBonus: 0.06
  },
  {
    id: 'deadly',
    label: 'Sinh tử',
    shortDesc: 'Thân mật ×2.0 · Sự kiện +10%',
    affectionMult: 2.0,
    eloDelta: 0,
    blunderMult: 1.0,
    eventChanceBonus: 0.1
  }
];

export function getDifficultyConfig(id: ConquestDifficulty): DifficultyConfig {
  return CONQUEST_DIFFICULTIES.find((d) => d.id === id) ?? CONQUEST_DIFFICULTIES[1];
}

export const DEFAULT_RELATIONSHIP_LEVELS: RelationshipMilestone[] = [
  {
    level: 1,
    name: 'Xa lạ',
    threshold: 0,
    description: 'Hai người mới chỉ gặp nhau bên bàn cờ.',
    greeting: 'Chào anh. Để xem ván cờ này thú vị tới đâu.',
    attitude: 'Khách sáo, giữ khoảng cách'
  },
  {
    level: 2,
    name: 'Quen biết',
    threshold: 30,
    description: 'Đã quen nhịp đánh và cách trò chuyện của nhau.',
    greeting: 'Ồ, lại gặp nhau rồi. Hôm nay anh cầm màu nào đây?',
    attitude: 'Thoải mái hơn, bớt dè dặt'
  },
  {
    level: 3,
    name: 'Thân thiết',
    threshold: 80,
    description: 'Bắt đầu mong chờ những ván tái đấu mỗi ngày.',
    greeting: 'Em chờ ván này suốt đấy. Uống chút gì rồi bắt đầu nhé!',
    attitude: 'Cởi mở, hay trêu đùa'
  },
  {
    level: 4,
    name: 'Thấu hiểu',
    threshold: 150,
    description: 'Hiểu rõ ý đồ ẩn sau từng nước cờ của đối phương.',
    greeting: 'Chẳng cần nói nhiều, em đọc được nhịp tim của anh trên bàn cờ rồi.',
    attitude: 'Tin cậy, chân thành'
  },
  {
    level: 5,
    name: 'Gắn kết',
    threshold: 250,
    description: 'Cặp đôi tri kỷ trên 64 ô cờ — thắng thua chỉ là cái cớ để gặp nhau.',
    greeting: '64 ô cờ là nơi duy nhất em luôn muốn ngồi đối diện anh.',
    attitude: 'Đặc biệt thân mật'
  }
];

export const DEFAULT_MID_GAME_EVENTS: MidGameEventDef[] = [
  {
    id: 'distracted',
    title: 'Mất tập trung',
    description: 'Tạm giảm 150 ELO trong 2 lượt',
    dialogue: 'Ơ… khoan đã, vừa có tiếng gì làm tôi hơi phân tâm mất rồi.',
    effectType: 'focus_drop',
    eloDelta: -150,
    durationTurns: 2,
    moodOverride: 'flustered',
    blunderBonus: 0.08
  },
  {
    id: 'focused_surge',
    title: 'Tăng hưng phấn',
    description: 'Tăng 150 ELO trong 2 lượt',
    dialogue: 'A, tôi nhìn thấy rồi! Thế trận bỗng sáng rực lên hẳn.',
    effectType: 'focus_boost',
    eloDelta: 150,
    durationTurns: 2,
    moodOverride: 'hyped',
    blunderBonus: -0.05
  },
  {
    id: 'aggressive_tempo',
    title: 'Đổi nhịp ép công',
    description: 'Ưu tiên tấn công & ăn quân trong 2 lượt',
    dialogue: 'Đủ phòng thủ rồi. Từ nước này tôi sẽ đẩy mạnh nhịp ép công!',
    effectType: 'aggressive',
    eloDelta: 80,
    durationTurns: 2,
    attackBias: 38,
    moodOverride: 'hyped'
  },
  {
    id: 'tea_break',
    title: 'Nghỉ trà giữa ván',
    description: 'Ổn định tâm lý · +3 Thân mật',
    dialogue: 'Nghỉ một nhịp nhấp ngụm trà ấm nhé. Ván cờ còn dài mà.',
    effectType: 'tea_break',
    eloDelta: 0,
    durationTurns: 1,
    affectionDelta: 3,
    moodOverride: 'calm'
  }
];

export const DEFAULT_CHAT_DIALOGUES: ChatDialogues = {
  CHAT_TAUNT: [
    'Ồ, anh tự tin đến thế sao? Để xem bàn cờ trả lời thế nào nhé.',
    'Khiêu khích không giúp vua anh an toàn hơn đâu đấy.',
    'Thú vị đấy, vừa đánh cờ vừa châm ngòi chiến tranh tâm lý à?',
    'Hừ… đừng trách nếu nước sau tôi đáp trả gắt hơn nhé!'
  ],
  CHAT_PLEAD: [
    'Năn nỉ kiểu đó dễ làm tôi mềm lòng lắm đấy… nhưng để tôi xem xét.',
    'Ơ kìa, sao lại xin nương tay giữa chừng thế?',
    'Được rồi, tôi không ép quá gắt… chỉ trong một hai nước thôi nhé.',
    'Chà, trông anh tội nghiệp quá làm tôi hơi mất tập trung rồi.'
  ],
  CHAT_COMPLIMENT: [
    'A… nói vậy làm tôi hơi ngại rồi đấy. Tập trung vào bàn cờ đi!',
    'Cảm ơn anh nhé. Lời khen đó khiến tinh thần tôi lên cao hẳn.',
    'Đừng có ngọt ngào bất ngờ như vậy giữa lúc tôi đang tính nước!',
    'Nghe dễ chịu thật… nhưng tôi vẫn không quên bảo vệ ngôi vua đâu.'
  ],
  CHAT_ACTION: [
    'Ồ… hành động đó hơi bất ngờ đấy, tôi khựng lại một giây rồi.',
    'Này này, đừng làm tôi mất nhịp tính toán ngay lúc căng thẳng chứ!',
    'Hừm, xem ra anh muốn đổi không khí quanh bàn cờ à?',
    'Nhịp tim hơi nhanh hơn bình thường rồi… tới lượt tôi đây.'
  ],
  CHAT_CASUAL: [
    'Vừa đánh cờ vừa trò chuyện thế này dễ chịu thật đấy.',
    'Tôi vẫn đang nghe anh đây. Tiếp tục nước cờ của anh đi nào.',
    '64 ô cờ yên tĩnh thế này rất hợp để tán gẫu chút.',
    'Thật ra đối thủ như anh làm buổi tối của tôi thú vị hơn nhiều.'
  ]
};

export function createCalmMood(): BotMoodState {
  return {
    type: 'calm',
    label: 'Bình tĩnh',
    turnsLeft: 0,
    eloDelta: 0,
    blunderBonus: 0,
    attackBias: 0,
    eventChanceBonus: 0
  };
}

export function getMoodPreset(type: BotMoodType, turnsLeft = 2): BotMoodState {
  switch (type) {
    case 'hurt':
      return {
        type: 'hurt',
        label: 'Tự ái',
        turnsLeft,
        eloDelta: 160,
        blunderBonus: 0.12, // reckless / leaves defensive gaps
        attackBias: 42,
        eventChanceBonus: 0.12
      };
    case 'flustered':
      return {
        type: 'flustered',
        label: 'Bối rối',
        turnsLeft,
        eloDelta: -180,
        blunderBonus: 0.2, // drops sharply & makes mistakes
        attackBias: -10,
        eventChanceBonus: 0.1
      };
    case 'hyped':
      return {
        type: 'hyped',
        label: 'Hưng phấn',
        turnsLeft,
        eloDelta: 120,
        blunderBonus: -0.02,
        attackBias: 24,
        eventChanceBonus: 0.08
      };
    case 'annoyed':
      return {
        type: 'annoyed',
        label: 'Bực bội',
        turnsLeft,
        eloDelta: 160,
        blunderBonus: 0.14, // aggressive push, slightly reckless
        attackBias: 48,
        eventChanceBonus: 0.16
      };
    case 'calm':
    default:
      return createCalmMood();
  }
}

export function getMoodToneClass(type: BotMoodType): {
  text: string;
  bg: string;
  border: string;
} {
  switch (type) {
    case 'hurt':
      return { text: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-400/25' };
    case 'flustered':
      return { text: 'text-pink-300', bg: 'bg-pink-500/10', border: 'border-pink-400/25' };
    case 'hyped':
      return { text: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-400/25' };
    case 'annoyed':
      return { text: 'text-rose-300', bg: 'bg-rose-500/10', border: 'border-rose-400/25' };
    case 'calm':
    default:
      return { text: 'text-slate-300', bg: 'bg-white/[0.04]', border: 'border-white/10' };
  }
}

export function getRelationshipLevels(waifu: WaifuCharacter): RelationshipMilestone[] {
  if (waifu.relationshipLevels && waifu.relationshipLevels.length >= 5) {
    return [...waifu.relationshipLevels].sort((a, b) => a.threshold - b.threshold);
  }
  if (waifu.relationshipLevels && waifu.relationshipLevels.length > 0) {
    // Pad with defaults so there are always 5 structured milestones
    const merged = [...DEFAULT_RELATIONSHIP_LEVELS];
    waifu.relationshipLevels.forEach((lv, i) => {
      if (i < 5) merged[i] = lv;
    });
    return merged.sort((a, b) => a.threshold - b.threshold);
  }
  return DEFAULT_RELATIONSHIP_LEVELS;
}

export function getRelationshipStatus(
  waifu: WaifuCharacter,
  affection: number
): {
  current: RelationshipMilestone;
  next: RelationshipMilestone | null;
  progressPct: number;
  levels: RelationshipMilestone[];
} {
  const levels = getRelationshipLevels(waifu);
  const safeAff = Math.max(0, affection);
  let current = levels[0];
  let next: RelationshipMilestone | null = levels[1] ?? null;

  for (let i = 0; i < levels.length; i++) {
    if (safeAff >= levels[i].threshold) {
      current = levels[i];
      next = levels[i + 1] ?? null;
    }
  }

  if (!next) {
    return { current, next: null, progressPct: 100, levels };
  }

  const span = Math.max(1, next.threshold - current.threshold);
  const pct = Math.max(0, Math.min(100, ((safeAff - current.threshold) / span) * 100));
  return { current, next, progressPct: pct, levels };
}

export function computeAffectionDelta(
  outcome: 'win' | 'draw' | 'lose',
  difficulty: ConquestDifficulty,
  moveCount: number,
  extraEventBonus = 0
): number {
  const cfg = getDifficultyConfig(difficulty);
  // Base points (player wins give the biggest boost; quick resignations < 4 moves yield minimal change)
  const base =
    outcome === 'win'
      ? 24
      : outcome === 'draw'
        ? 14
        : moveCount >= 10
          ? 8
          : 4;
  return Math.max(1, Math.round(base * cfg.affectionMult) + extraEventBonus);
}

export function applyAffectionGain(
  waifu: WaifuCharacter,
  progress: WaifuProgress,
  delta: number
): {
  nextProgress: WaifuProgress;
  newlyUnlocked: RelationshipMilestone[];
} {
  const levels = getRelationshipLevels(waifu);
  const lockedLv = progress.lockedRouteLevel ?? null;
  let nextAffection = Math.max(0, progress.affection + delta);
  const prevUnlocked = new Set(progress.unlockedLevels || [1]);
  const newlyUnlocked: RelationshipMilestone[] = [];

  if (lockedLv && lockedLv >= 1 && lockedLv <= 5) {
    // Freeze milestone progression at locked route level
    const nextLv = levels.find((l) => l.level === lockedLv + 1);
    if (nextLv && nextAffection >= nextLv.threshold) {
      nextAffection = Math.max(progress.affection, nextLv.threshold - 1);
    }
  } else {
    for (const lv of levels) {
      if (nextAffection >= lv.threshold && !prevUnlocked.has(lv.level)) {
        prevUnlocked.add(lv.level);
        newlyUnlocked.push(lv);
      }
    }
  }

  const nextUnlockedEvents = new Set(progress.unlockedEvents || []);
  for (const lv of newlyUnlocked) {
    nextUnlockedEvents.add(`milestone:${lv.level}`);
  }

  return {
    nextProgress: {
      ...progress,
      affection: nextAffection,
      unlockedLevels: Array.from(prevUnlocked).sort((a, b) => a - b),
      unlockedEvents: Array.from(nextUnlockedEvents),
      lockedRouteLevel: lockedLv
    },
    newlyUnlocked
  };
}

/**
 * Removes Vietnamese diacritics for resilient keyword matching.
 */
export function stripVietnameseDiacritics(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export interface ChatAnalysisResult {
  intent: ChatIntent;
  isAction: boolean;
  mood: BotMoodState;
  affectionDelta: number;
  reply: string;
}

const TAUNT_KEYWORDS = [
  'ga', 'non', 'thua', 'cham', 'te', 'ngoc', 'do', 'khinh',
  'de ot', 'xem thuong', 'chap', 'choi ngu', 'may man', 'noob', 'ez',
  'de qua', 'chan qua', 'kem', 'bo tay', 'so a', 'run a', 'coi thuong',
  'danh yeu', 'choi yeu', 'qua yeu', 'yeu qua', 'yeu xiu'
];

const PLEAD_KEYWORDS = [
  'nan ni', 'xin', 'tha', 'nhuong', 'nhe tay', 'thuong', 'dung ep',
  'du ma', 'di ma', 'cuu', 'cho thang', 'xin loi', 'hoi han', 'dung chieu',
  'cho di lai', 'goi y', 'di nhe', 'please', 'lam on', 'em oi', 'chi oi'
];

const COMPLIMENT_KEYWORDS = [
  'gioi', 'dep', 'xinh', 'de thuong', 'dinh', 'hay qua', 'tuyet', 'thich',
  'khen', 'tai gioi', 'sac sao', 'thong minh', 'ngau', 'pro',
  'xuat sac', 'dang yeu', 'ngoan', 'muot', 'chat', 'cute',
  'tot lam', 'cam on', 'tuyet voi', 'kham phuc'
];

function hasPhrase(normalizedText: string, keywords: string[]): boolean {
  const padded = ` ${normalizedText.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  return keywords.some((kw) => {
    const cleanKw = stripVietnameseDiacritics(kw)
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanKw) return false;
    return padded.includes(` ${cleanKw} `);
  });
}

export function detectChatIntent(rawText: string): { intent: ChatIntent; isAction: boolean } {
  const trimmed = rawText.trim();
  const lower = trimmed.toLowerCase();
  const isAction =
    /^\*[^*]+\*$/.test(trimmed) ||
    /^\[[^\]]+\]$/.test(trimmed) ||
    /\*[^*]{2,}\*/.test(trimmed);

  const normalized = stripVietnameseDiacritics(trimmed);
  const paddedLower = ` ${lower.replace(/[.,!?;:"'()\[\]{}*~]/g, ' ').replace(/\s+/g, ' ').trim()} `;

  if (paddedLower.includes(' yếu ') || hasPhrase(normalized, TAUNT_KEYWORDS)) {
    return { intent: 'taunt', isAction };
  }
  if (hasPhrase(normalized, PLEAD_KEYWORDS)) {
    return { intent: 'plead', isAction };
  }
  if (paddedLower.includes(' yêu ') || hasPhrase(normalized, COMPLIMENT_KEYWORDS)) {
    return { intent: 'compliment', isAction };
  }
  if (isAction) {
    return { intent: 'action', isAction: true };
  }
  return { intent: 'casual', isAction: false };
}

function pickFromPool(pool: string[], lastReply?: string): string {
  if (pool.length === 0) return '…';
  if (pool.length === 1) return pool[0];
  const filtered = lastReply ? pool.filter((l) => l !== lastReply) : pool;
  const src = filtered.length > 0 ? filtered : pool;
  return src[Math.floor(Math.random() * src.length)];
}

export function analyzePlayerChat(
  waifu: WaifuCharacter,
  rawText: string,
  lastBotReply?: string
): ChatAnalysisResult {
  const { intent, isAction } = detectChatIntent(rawText);
  const customChats = waifu.chatDialogues;

  let pool: string[];
  let mood: BotMoodState;
  let affectionDelta = 0;

  switch (intent) {
    case 'taunt':
      pool =
        customChats?.CHAT_TAUNT?.length
          ? customChats.CHAT_TAUNT
          : DEFAULT_CHAT_DIALOGUES.CHAT_TAUNT;
      mood =
        Math.random() < 0.55
          ? getMoodPreset('hurt', 2)
          : getMoodPreset('annoyed', 2);
      affectionDelta = -1;
      break;
    case 'plead':
      pool =
        customChats?.CHAT_PLEAD?.length
          ? customChats.CHAT_PLEAD
          : DEFAULT_CHAT_DIALOGUES.CHAT_PLEAD;
      mood = getMoodPreset('flustered', 2);
      affectionDelta = 1;
      break;
    case 'compliment':
      pool =
        customChats?.CHAT_COMPLIMENT?.length
          ? customChats.CHAT_COMPLIMENT
          : DEFAULT_CHAT_DIALOGUES.CHAT_COMPLIMENT;
      mood =
        Math.random() < 0.55
          ? getMoodPreset('hyped', 2)
          : getMoodPreset('flustered', 2);
      affectionDelta = 2;
      break;
    case 'action':
      pool =
        customChats?.CHAT_ACTION?.length
          ? customChats.CHAT_ACTION
          : DEFAULT_CHAT_DIALOGUES.CHAT_ACTION;
      mood = getMoodPreset('flustered', 2);
      affectionDelta = 1;
      break;
    case 'casual':
    default:
      pool =
        customChats?.CHAT_CASUAL?.length
          ? customChats.CHAT_CASUAL
          : DEFAULT_CHAT_DIALOGUES.CHAT_CASUAL;
      mood = createCalmMood();
      affectionDelta = 1;
      break;
  }

  return {
    intent,
    isAction,
    mood,
    affectionDelta,
    reply: pickFromPool(pool, lastBotReply)
  };
}

export function getMidGameEventPool(waifu: WaifuCharacter): MidGameEventDef[] {
  if (waifu.midGameEvents && waifu.midGameEvents.length > 0) {
    return waifu.midGameEvents;
  }
  return DEFAULT_MID_GAME_EVENTS;
}

export function tryTriggerMidGameEvent(
  waifu: WaifuCharacter,
  moveCount: number,
  cooldownLeft: number,
  difficulty: ConquestDifficulty,
  mood: BotMoodState,
  lastEventId?: string,
  rng: () => number = Math.random,
  extraEventBoost = 0
): MidGameEventDef | null {
  // Never trigger on the very first 3 plies
  if (moveCount < 4) return null;
  if (cooldownLeft > 0) return null;

  const diffCfg = getDifficultyConfig(difficulty);
  const baseChance = typeof waifu.eventChance === 'number' ? waifu.eventChance : 0.16;
  const effectiveChance = Math.max(
    0,
    Math.min(0.85, baseChance + diffCfg.eventChanceBonus + mood.eventChanceBonus + extraEventBoost)
  );

  if (rng() > effectiveChance) return null;

  const pool = getMidGameEventPool(waifu);
  const filtered = lastEventId && pool.length > 1 ? pool.filter((e) => e.id !== lastEventId) : pool;
  const idx = Math.floor(rng() * filtered.length);
  return filtered[Math.max(0, Math.min(filtered.length - 1, idx))] ?? null;
}

export function tickMoodAndEvent(
  mood: BotMoodState,
  activeEvent: ActiveMidGameEvent | null,
  cooldownLeft: number
): {
  nextMood: BotMoodState;
  nextActiveEvent: ActiveMidGameEvent | null;
  nextCooldownLeft: number;
} {
  const nextMood: BotMoodState =
    mood.turnsLeft > 1
      ? { ...mood, turnsLeft: mood.turnsLeft - 1 }
      : createCalmMood();

  const nextActiveEvent: ActiveMidGameEvent | null =
    activeEvent && activeEvent.turnsLeft > 1
      ? { ...activeEvent, turnsLeft: activeEvent.turnsLeft - 1 }
      : null;

  const nextCooldownLeft = Math.max(0, cooldownLeft - 1);

  return {
    nextMood,
    nextActiveEvent,
    nextCooldownLeft
  };
}

export function composeAiModifiers(
  difficulty: ConquestDifficulty,
  mood: BotMoodState,
  activeEvent: ActiveMidGameEvent | null
): AIModifiers {
  void difficulty; // Conquest difficulty ONLY multiplies affection & event chance now
  const ev = activeEvent?.event;

  const eloDelta =
    (mood.turnsLeft > 0 ? mood.eloDelta : 0) +
    (ev ? ev.eloDelta : 0);

  const blunderBonus = Math.max(
    -0.2,
    Math.min(
      0.45,
      (mood.turnsLeft > 0 ? mood.blunderBonus : 0) + (ev?.blunderBonus ?? 0)
    )
  );

  const attackBias =
    (mood.turnsLeft > 0 ? mood.attackBias : 0) + (ev?.attackBias ?? 0);

  return {
    eloDelta,
    blunderBonus,
    attackBias,
    blunderMult: 1.0
  };
}

export function computeEffectiveElo(
  baseElo: number,
  mood: BotMoodState,
  activeEvent: ActiveMidGameEvent | null
): { baseElo: number; effectiveElo: number; delta: number; moodDelta: number; eventDelta: number } {
  const moodDelta = mood.turnsLeft > 0 ? mood.eloDelta : 0;
  const eventDelta = activeEvent?.event.eloDelta ?? 0;
  const delta = moodDelta + eventDelta;
  const effectiveElo = Math.max(400, Math.min(3000, Math.round(baseElo + delta)));
  return { baseElo, effectiveElo, delta, moodDelta, eventDelta };
}

export function getEndGameEventContent(
  waifu: WaifuCharacter,
  outcome: 'WIN' | 'LOSE' | 'DRAW'
): { title: string; dialogue: string; cgImage?: string } {
  const ev = waifu.endEvents?.[outcome];
  const cg = ev?.cgImage || waifu.cgImages?.[outcome];

  if (ev) {
    return {
      title: ev.title,
      dialogue: ev.dialogue,
      cgImage: cg
    };
  }

  const defaultTitles: Record<'WIN' | 'LOSE' | 'DRAW', string> = {
    WIN: `Khoảnh khắc chiến thắng của ${waifu.name}`,
    LOSE: `Khoảnh khắc khuất phục của ${waifu.name}`,
    DRAW: `Sự cân bằng cùng ${waifu.name}`
  };

  const fallbackPool = waifu.dialogues[outcome] ?? [];
  return {
    title: defaultTitles[outcome],
    dialogue: fallbackPool[0] ?? 'Một ván cờ thật đáng nhớ.',
    cgImage: cg
  };
}

// ============================================================
// Turn 6: Mindgame / Bluff, Fractured States & Rematch Helpers
// ============================================================

export const BLUFF_ZONE_LABELS: Record<BluffZone, string> = {
  kingside: 'Cánh Vua',
  queenside: 'Cánh Hậu',
  center: 'Trung tâm',
  trap: 'Cạm bẫy chiến thuật'
};

export const DEFAULT_BLUFF_LINES: Array<{ zone: BluffZone; line: string }> = [
  { zone: 'kingside', line: 'Hừm… cánh vua của anh trông mong manh rồi đấy, tôi sắp mở đòn ở đó!' },
  { zone: 'kingside', line: 'Cứ giữ nguyên bên kia đi, hướng công chính của tôi nằm bên cánh vua cơ.' },
  { zone: 'queenside', line: 'Tôi đang chuẩn bị tràn quân bên cánh hậu, anh đã kịp che chắn chưa?' },
  { zone: 'queenside', line: 'Đừng chủ quan cánh hậu, quân tôi vừa liếc sang góc đó rồi đấy.' },
  { zone: 'center', line: 'Trung tâm sắp nổ tung rồi — nước này tôi ép thẳng trục giữa.' },
  { zone: 'trap', line: 'Anh tưởng mình đang lời thế à? Cẩn thận đấy, tôi vừa giăng xong cái bẫy rồi!' },
  { zone: 'trap', line: 'Ăn thêm đi nào… mỗi nước tham một chút là càng gần bẫy của tôi hơn.' }
];

export const DEFAULT_FRACTURED_LINES: Record<FracturedStateType, string[]> = {
  sulking: [
    'Hừ… anh cứ nói kiểu đó nữa đi, tôi đang dỗi đấy.',
    'Không muốn nói nhiều với anh lúc này đâu… đi cờ đi.',
    'Ai thèm cười với anh chứ. Ván này tôi chỉ trả lời bằng nước đi thôi.'
  ],
  tense: [
    'Anh đi kiểu thiếu tập trung thế này làm tôi tụt hứng lắm đấy.',
    'Không khí quanh bàn cờ căng rồi đây… bớt mắc lỗi ngớ ngẩn lại nhé.',
    'Nếu anh không nghiêm túc thì tôi cũng chẳng muốn chiều lòng đâu.'
  ],
  distant: [
    'Tôi nghĩ chúng ta nên giữ khoảng cách một chút trong vài ván tới.',
    '…Tôi sẽ chỉ đánh đúng luật thôi. Chuyện khác tạm gác lại đi.',
    'Nói thật là lúc này tôi hơi mệt với cách anh khiêu khích rồi.'
  ]
};

export const DEFAULT_REMATCH_LINES: Record<RematchMode, Record<LastMatchOutcome, string[]>> = {
  revenge: {
    win: ['Vừa thua tôi mà đã đòi trả thù ngay à? Được thôi, tôi thích sự liều lĩnh đó!'],
    loss: ['Hừ, ván trước tôi lơ là thôi! Ván này trả thù, anh đừng hòng thắng dễ lần hai.'],
    draw: ['Bất phân thắng bại nên muốn quyết ăn thua ngay sao? Nhận kèo!']
  },
  swap: {
    win: ['Đổi phe kiểm chứng thực lực à? Cầm Trắng thử xem anh làm được gì tôi nhé.'],
    loss: ['Đổi màu quân để chứng minh ván trước không phải do lợi thế đi trước chứ gì? Chiều anh!'],
    draw: ['Cùng thế trận mà đổi bên xem ai khai thác sâu hơn. Rất công bằng!']
  },
  yield: {
    win: ['Nhường tôi cầm Trắng dò bài sao? Vậy tôi sẽ không khách sáo ở khai cuộc đâu.'],
    loss: ['Dám nhường tôi đi trước sau khi vừa thắng tôi à… tự tin gớm đấy!'],
    draw: ['Nhường nhịp khai cuộc để thăm dò ý đồ của tôi à? Để xem anh đọc được bao nhiêu.']
  }
};

export function parseTaggedBluffEntries(waifu: WaifuCharacter): Array<{ zone: BluffZone; line: string }> {
  const raw = waifu.bluffLines ?? [];
  if (raw.length === 0) return DEFAULT_BLUFF_LINES;
  const zones: BluffZone[] = ['kingside', 'queenside', 'center', 'trap'];
  return raw.map((entry, idx) => {
    const parts = entry.split('|').map((p) => p.trim());
    if (parts.length >= 2) {
      const z = parts[0].toLowerCase() as BluffZone;
      if (zones.includes(z)) {
        return { zone: z, line: parts.slice(1).join(' | ').trim() };
      }
    }
    return { zone: zones[idx % zones.length], line: entry.trim() };
  }).filter((it) => Boolean(it.line));
}

export function evaluateBluffTruthfulness(
  announcedZone: BluffZone,
  destSquare: string,
  isCheck: boolean,
  isCapture: boolean,
  isSacrifice: boolean
): boolean {
  const file = destSquare[0] || '';
  switch (announcedZone) {
    case 'kingside':
      return file === 'f' || file === 'g' || file === 'h';
    case 'queenside':
      return file === 'a' || file === 'b' || file === 'c';
    case 'center':
      return file === 'd' || file === 'e';
    case 'trap':
      return isCheck || isSacrifice || isCapture;
    default:
      return false;
  }
}

export function tryCreateBluffPrompt(
  waifu: WaifuCharacter,
  evalFromAiCp: number,
  playerMaterialAdvantage: number,
  moveCount: number,
  cooldownLeft: number,
  rng: () => number = Math.random,
  bluffChanceMod = 0
): { zone: BluffZone; label: string; line: string } | null {
  if (moveCount < 6 || cooldownLeft > 0) return null;
  const underPressure = evalFromAiCp <= -150 || playerMaterialAdvantage >= 2;
  if (!underPressure) return null;
  const baseChance = evalFromAiCp <= -350 ? 0.45 : 0.32;
  const chance = Math.max(0.05, Math.min(0.85, baseChance + bluffChanceMod));
  if (rng() > chance) return null;
  const pool = parseTaggedBluffEntries(waifu);
  const picked = pool[Math.floor(rng() * pool.length)] ?? DEFAULT_BLUFF_LINES[0];
  return {
    zone: picked.zone,
    label: BLUFF_ZONE_LABELS[picked.zone],
    line: picked.line
  };
}

export function finalizeBluffInfo(
  prompt: { zone: BluffZone; label: string; line: string },
  actualMoveSan: string,
  destSquare: string,
  isCheck: boolean,
  isCapture: boolean,
  isSacrifice: boolean
): BluffMoveInfo {
  const truthful = evaluateBluffTruthfulness(
    prompt.zone,
    destSquare,
    isCheck,
    isCapture,
    isSacrifice
  );
  return {
    announcedZone: prompt.zone,
    announcedLabel: prompt.label,
    line: prompt.line,
    actualMoveSan,
    truthful
  };
}

export function createFracturedState(
  type: FracturedStateType,
  reason: string
): FracturedState {
  switch (type) {
    case 'sulking':
      return {
        type,
        label: 'Dỗi',
        reason,
        reliefGoal: 'Dỗ bằng 2 câu khen/năn nỉ hoặc thắng đẹp không blunder',
        triggeredAt: Date.now(),
        healProgress: 0
      };
    case 'tense':
      return {
        type,
        label: 'Căng thẳng',
        reason,
        reliefGoal: 'Thắng sạch không blunder hoặc dỗ 2 câu thiện chí',
        triggeredAt: Date.now(),
        healProgress: 0
      };
    case 'distant':
      return {
        type,
        label: 'Giữ khoảng cách',
        reason,
        reliefGoal: 'Trò chuyện dịu lại 2 lần hoặc thắng một ván chuẩn xác',
        triggeredAt: Date.now(),
        healProgress: 0
      };
  }
}

export function getFracturedTheme(type: FracturedStateType): {
  badge: string;
  panelBorder: string;
  barGradient: string;
  avatarRing: string;
  text: string;
} {
  switch (type) {
    case 'sulking':
      return {
        badge: 'bg-pink-500/20 border-pink-400/45 text-pink-200',
        panelBorder: 'rgba(244, 114, 182, 0.55)',
        barGradient: 'from-pink-700 to-rose-400',
        avatarRing: '#ec4899',
        text: 'text-pink-300'
      };
    case 'tense':
      return {
        badge: 'bg-rose-500/20 border-rose-400/50 text-rose-200',
        panelBorder: 'rgba(244, 63, 94, 0.6)',
        barGradient: 'from-rose-700 to-amber-500',
        avatarRing: '#f43f5e',
        text: 'text-rose-300'
      };
    case 'distant':
    default:
      return {
        badge: 'bg-cyan-500/18 border-cyan-400/40 text-cyan-200',
        panelBorder: 'rgba(56, 189, 248, 0.48)',
        barGradient: 'from-slate-600 to-cyan-500',
        avatarRing: '#38bdf8',
        text: 'text-cyan-300'
      };
  }
}

export function pickFracturedLine(
  waifu: WaifuCharacter,
  type: FracturedStateType,
  lastLine?: string
): string {
  const custom = waifu.fracturedLines ?? [];
  const typedMatches = custom
    .map((ln) => ln.split('|').map((p) => p.trim()))
    .filter((parts) => parts.length >= 2 && parts[0].toLowerCase() === type)
    .map((parts) => parts.slice(1).join(' | ').trim())
    .filter(Boolean);
  const genericMatches = custom
    .filter((ln) => !ln.includes('|'))
    .map((ln) => ln.trim())
    .filter(Boolean);

  const pool =
    typedMatches.length > 0
      ? typedMatches
      : genericMatches.length > 0
        ? genericMatches
        : DEFAULT_FRACTURED_LINES[type];
  return pickFromPool(pool, lastLine);
}

export function evaluateFracturedOnChat(
  progress: WaifuProgress,
  intent: ChatIntent,
  options?: {
    healGoal?: number;
    resistChance?: number;
    rng?: () => number;
  }
): {
  nextProgress: WaifuProgress;
  triggered: FracturedState | null;
  healed: FracturedState | null;
  resisted?: boolean;
} {
  const curFrac = progress.fracturedState ?? null;
  let tauntStreak = progress.tauntStreak ?? 0;
  const healGoal = Math.max(1, options?.healGoal ?? 2);
  const resistChance = Math.max(0, Math.min(0.9, options?.resistChance ?? 0));
  const rng = options?.rng ?? Math.random;

  if (intent === 'taunt') {
    tauntStreak += 1;
    if (!curFrac && tauntStreak >= 3) {
      if (resistChance > 0 && rng() < resistChance) {
        return {
          nextProgress: { ...progress, tauntStreak: Math.max(0, tauntStreak - 1) },
          triggered: null,
          healed: null,
          resisted: true
        };
      }
      const type: FracturedStateType = tauntStreak >= 4 ? 'distant' : 'sulking';
      const created = createFracturedState(
        type,
        `Bị khiêu khích liên tục ${tauntStreak} lần`
      );
      return {
        nextProgress: {
          ...progress,
          tauntStreak,
          fracturedState: created
        },
        triggered: created,
        healed: null
      };
    }
    return {
      nextProgress: { ...progress, tauntStreak },
      triggered: null,
      healed: null
    };
  }

  // Positive / soothing intents reset tauntStreak and advance healProgress
  const isSoothing = intent === 'compliment' || intent === 'plead' || intent === 'action';
  const nextTaunt = isSoothing ? 0 : Math.max(0, tauntStreak - 1);

  if (curFrac && isSoothing) {
    const nextHeal = (curFrac.healProgress || 0) + 1;
    if (nextHeal >= healGoal) {
      return {
        nextProgress: {
          ...progress,
          tauntStreak: 0,
          blunderStreak: 0,
          fracturedState: null
        },
        triggered: null,
        healed: curFrac
      };
    }
    return {
      nextProgress: {
        ...progress,
        tauntStreak: nextTaunt,
        fracturedState: { ...curFrac, healProgress: nextHeal }
      },
      triggered: null,
      healed: null
    };
  }

  return {
    nextProgress: { ...progress, tauntStreak: nextTaunt },
    triggered: null,
    healed: null
  };
}

export function evaluateFracturedOnPlayerBlunder(
  progress: WaifuProgress,
  isBlunder: boolean,
  options?: {
    resistChance?: number;
    rng?: () => number;
  }
): {
  nextProgress: WaifuProgress;
  triggered: FracturedState | null;
  resisted?: boolean;
} {
  if (!isBlunder) {
    return {
      nextProgress: { ...progress, blunderStreak: 0 },
      triggered: null
    };
  }
  const blunderStreak = (progress.blunderStreak ?? 0) + 1;
  const resistChance = Math.max(0, Math.min(0.9, options?.resistChance ?? 0));
  const rng = options?.rng ?? Math.random;

  if (!progress.fracturedState && blunderStreak >= 3) {
    if (resistChance > 0 && rng() < resistChance) {
      return {
        nextProgress: { ...progress, blunderStreak: Math.max(0, blunderStreak - 1) },
        triggered: null,
        resisted: true
      };
    }
    const created = createFracturedState(
      'tense',
      `Mắc chuỗi ${blunderStreak} nước Blunder liên tiếp`
    );
    return {
      nextProgress: {
        ...progress,
        blunderStreak,
        fracturedState: created
      },
      triggered: created
    };
  }
  return {
    nextProgress: { ...progress, blunderStreak },
    triggered: null
  };
}

export function tryHealFracturedOnGameEnd(
  progress: WaifuProgress,
  outcome: 'win' | 'draw' | 'loss',
  playerBlunderCount: number
): { nextProgress: WaifuProgress; healed: FracturedState | null } {
  const curFrac = progress.fracturedState ?? null;
  if (!curFrac) return { nextProgress: progress, healed: null };
  if (outcome === 'win' && playerBlunderCount === 0) {
    return {
      nextProgress: {
        ...progress,
        fracturedState: null,
        tauntStreak: 0,
        blunderStreak: 0
      },
      healed: curFrac
    };
  }
  return { nextProgress: progress, healed: null };
}

export function resolveRematchSide(
  mode: RematchMode,
  previousPlayerColor: 'w' | 'b'
): 'w' | 'b' {
  if (mode === 'revenge') return previousPlayerColor;
  if (mode === 'swap') return previousPlayerColor === 'w' ? 'b' : 'w';
  // yield: let opponent play White (first move) to probe their opening
  return 'b';
}

export function pickRematchLine(
  waifu: WaifuCharacter,
  mode: RematchMode,
  lastOutcome: LastMatchOutcome
): string {
  const custom = waifu.rematchLines ?? [];
  const exact: string[] = [];
  const byMode: string[] = [];
  const generic: string[] = [];

  for (const raw of custom) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const parts = trimmed.split('|').map((p) => p.trim());
    if (parts.length >= 3) {
      const m = parts[0].toLowerCase();
      const o = parts[1].toLowerCase();
      const line = parts.slice(2).join(' | ').trim();
      if (!line) continue;
      if (m === mode && o === lastOutcome) exact.push(line);
      else if (m === mode) byMode.push(line);
    } else if (parts.length === 2) {
      const m = parts[0].toLowerCase();
      if (m === mode) byMode.push(parts[1]);
      else generic.push(trimmed);
    } else {
      generic.push(trimmed);
    }
  }

  const pool =
    exact.length > 0
      ? exact
      : byMode.length > 0
        ? byMode
        : generic.length > 0
          ? generic
          : DEFAULT_REMATCH_LINES[mode][lastOutcome];

  return pickFromPool(pool);
}

// ============================================================
// Turn 7: Dynamic AI Pacing, Slide Duration & Square Visual Helpers
// ============================================================

export interface PaceModeMeta {
  id: AiPaceMode;
  label: string;
  baseDelayMs: number;
  minFloorMs: number;
  maxCapMs: number;
  slideMs: number;
}

export const PACE_MODE_CONFIG: Record<AiPaceMode, PaceModeMeta> = {
  slow: {
    id: 'slow',
    label: 'Chậm',
    baseDelayMs: 1450,
    minFloorMs: 900,
    maxCapMs: 3600,
    slideMs: 380
  },
  normal: {
    id: 'normal',
    label: 'Vừa',
    baseDelayMs: 980,
    minFloorMs: 700,
    maxCapMs: 2600,
    slideMs: 320
  },
  fast: {
    id: 'fast',
    label: 'Nhanh',
    baseDelayMs: 720,
    minFloorMs: 520,
    maxCapMs: 1550,
    slideMs: 260
  }
};

export interface ComputeAiThinkDelayParams {
  paceMode: AiPaceMode;
  mood: BotMoodType;
  fractured?: boolean;
  isBook?: boolean;
  isMajorCapture?: boolean;
  isInCheck?: boolean;
  isTenseOrImbalanced?: boolean;
  isEndgame?: boolean;
  isBluff?: boolean;
  rng?: () => number;
}

export interface ComputedAiThinkDelay {
  totalMs: number;
  slideMs: number;
  moodFactor: number;
  positionFactor: number;
  label: string;
}

export function computeAiThinkDelayMs({
  paceMode,
  mood,
  fractured = false,
  isBook = false,
  isMajorCapture = false,
  isInCheck = false,
  isTenseOrImbalanced = false,
  isEndgame = false,
  isBluff = false,
  rng = Math.random
}: ComputeAiThinkDelayParams): ComputedAiThinkDelay {
  const cfg = PACE_MODE_CONFIG[paceMode] ?? PACE_MODE_CONFIG.normal;

  let moodFactor = 1.0;
  switch (mood) {
    case 'hyped':
      moodFactor = 0.75;
      break;
    case 'hurt':
      moodFactor = 0.7 + rng() * 0.55; // 0.70..1.25 erratic prideful tempo
      break;
    case 'annoyed':
      moodFactor = 0.65 + rng() * 0.7; // 0.65..1.35 snappy or brooding
      break;
    case 'flustered':
      moodFactor = 1.45;
      break;
    case 'calm':
    default:
      moodFactor = 1.0;
      break;
  }

  if (fractured) {
    moodFactor = Math.max(moodFactor, 1.3);
  }

  let positionFactor = 1.0;
  let label = 'Đang cân nhắc...';

  if (isInCheck) {
    positionFactor = 1.55;
    label = 'Đang tìm đường hóa giải chiếu...';
  } else if (isTenseOrImbalanced) {
    positionFactor = 1.42 + rng() * 0.24; // ~1.42..1.66
    label = 'Đang tính đòn phản công...';
  } else if (isMajorCapture) {
    positionFactor = 1.15;
    label = 'Đang cân nhắc trao đổi quân...';
  } else if (isBook) {
    positionFactor = 0.8;
    label = 'Đang vào nhịp khai cuộc...';
  } else if (isEndgame) {
    positionFactor = 0.92 + rng() * 0.28; // 0.92..1.20
    label = 'Đang tính tàn cuộc...';
  }

  if (isBluff) {
    positionFactor += 0.28;
    label = 'Đang ấp ủ một nước đánh...';
  } else if (fractured) {
    label = 'Đang lặng lẽ quan sát bàn cờ...';
  } else if (mood === 'flustered') {
    label = 'Hơi bối rối... đang định thần lại';
  } else if (mood === 'hyped') {
    label = 'Đang tăng tốc tính toán...';
  }

  const jitter = (rng() - 0.5) * 180;
  const raw = cfg.baseDelayMs * moodFactor * positionFactor + jitter;
  const totalMs = Math.round(Math.max(cfg.minFloorMs, Math.min(cfg.maxCapMs, raw)));

  return {
    totalMs,
    slideMs: cfg.slideMs,
    moodFactor,
    positionFactor,
    label
  };
}

export function buildSquareTextureImage(
  texture: SquareTexture | undefined,
  isLight: boolean
): string | undefined {
  switch (texture) {
    case 'wood':
      return isLight
        ? 'repeating-linear-gradient(12deg, rgba(120,76,34,0.06) 0px, rgba(120,76,34,0.06) 2px, transparent 2px, transparent 9px), repeating-linear-gradient(-4deg, rgba(255,255,255,0.07) 0px, rgba(255,255,255,0.07) 1px, transparent 1px, transparent 14px)'
        : 'repeating-linear-gradient(12deg, rgba(0,0,0,0.14) 0px, rgba(0,0,0,0.14) 2px, transparent 2px, transparent 8px), repeating-linear-gradient(-3deg, rgba(255,230,190,0.06) 0px, rgba(255,230,190,0.06) 1px, transparent 1px, transparent 13px)';
    case 'marble':
      return isLight
        ? 'linear-gradient(132deg, transparent 20%, rgba(255,255,255,0.28) 38%, transparent 50%, rgba(180,150,90,0.14) 72%, transparent 86%), radial-gradient(circle at 22% 76%, rgba(160,130,80,0.12), transparent 55%)'
        : 'linear-gradient(128deg, transparent 18%, rgba(226,189,100,0.16) 36%, transparent 48%, rgba(255,255,255,0.09) 70%, transparent 84%), radial-gradient(circle at 75% 24%, rgba(216,179,106,0.12), transparent 58%)';
    case 'dots':
      return isLight
        ? 'radial-gradient(rgba(15,23,42,0.11) 1px, transparent 1.2px)'
        : 'radial-gradient(rgba(255,255,255,0.11) 1px, transparent 1.2px)';
    case 'gloss':
      return 'linear-gradient(145deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 38%, transparent 52%, rgba(0,0,0,0.10) 100%)';
    case 'flat':
    default:
      return undefined;
  }
}

export function getAutoContrastColor(hexOrColor: string | undefined, fallbackLight = '#1e2433', fallbackDark = '#f1f5f9'): string {
  if (!hexOrColor) return fallbackDark;
  const trimmed = hexOrColor.trim();
  const hexMatch = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!hexMatch) return fallbackDark;
  let hex = hexMatch[1];
  if (hex.length === 3) {
    hex = hex.split('').map((c) => c + c).join('');
  }
  const r = Number.parseInt(hex.slice(0, 2), 16);
  const g = Number.parseInt(hex.slice(2, 4), 16);
  const b = Number.parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? fallbackLight : fallbackDark;
}

export function hexToRgba(color: string | undefined, alpha: number): string {
  const safeAlpha = Math.max(0, Math.min(1, alpha));
  if (!color) return `rgba(222, 217, 232, ${safeAlpha})`;
  const trimmed = color.trim();
  const hexMatch = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${safeAlpha})`;
  }
  const rgbMatch = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${safeAlpha})`;
  }
  return trimmed;
}

