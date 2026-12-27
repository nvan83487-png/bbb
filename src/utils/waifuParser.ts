import type {
  ActionTone,
  BotMoodType,
  ChatDialogues,
  DialogueCategory,
  EmotionType,
  EndGameEventsMap,
  InteractionMenuItem,
  MidGameEffectType,
  MidGameEventDef,
  PiecePresetId,
  RelationshipMilestone,
  SpeechTone,
  WaifuCharacter,
  WaifuDialogues,
  WaifuSkinConfig
} from '../types/chess';
import {
  DEFAULT_CHAT_DIALOGUES,
  DEFAULT_MID_GAME_EVENTS,
  DEFAULT_RELATIONSHIP_LEVELS
} from './waifuSystems';

const EMPTY_DIALOGUES = (): WaifuDialogues => ({
  START: [],
  PLAYER_GOOD_MOVE: [],
  PLAYER_BLUNDER: [],
  CHECK: [],
  CAPTURE: [],
  WIN: [],
  LOSE: [],
  DRAW: []
});

const EMPTY_CHAT_DIALOGUES = (): ChatDialogues => ({
  CHAT_TAUNT: [],
  CHAT_PLEAD: [],
  CHAT_COMPLIMENT: [],
  CHAT_ACTION: [],
  CHAT_CASUAL: []
});

type AnySection =
  | DialogueCategory
  | keyof ChatDialogues
  | 'RELATIONSHIP_LEVELS'
  | 'MID_GAME_EVENTS'
  | 'EVENT_WIN'
  | 'EVENT_LOSE'
  | 'EVENT_DRAW'
  | 'BLUFF_LINES'
  | 'FRACTURED_LINES'
  | 'REMATCH_LINES'
  | 'SPEECH_MENU'
  | 'ACTION_MENU'
  | 'SKINS';

const SECTION_MAP: Record<string, AnySection> = {
  DIALOGUE_START: 'START',
  START: 'START',
  DIALOGUE_PLAYER_GOOD_MOVE: 'PLAYER_GOOD_MOVE',
  PLAYER_GOOD_MOVE: 'PLAYER_GOOD_MOVE',
  DIALOGUE_PLAYER_BLUNDER: 'PLAYER_BLUNDER',
  PLAYER_BLUNDER: 'PLAYER_BLUNDER',
  DIALOGUE_CHECK: 'CHECK',
  CHECK: 'CHECK',
  DIALOGUE_CAPTURE: 'CAPTURE',
  CAPTURE: 'CAPTURE',
  DIALOGUE_WIN: 'WIN',
  WIN: 'WIN',
  DIALOGUE_LOSE: 'LOSE',
  LOSE: 'LOSE',
  DIALOGUE_DRAW: 'DRAW',
  DRAW: 'DRAW',
  // Extended v2 sections
  RELATIONSHIP_LEVELS: 'RELATIONSHIP_LEVELS',
  AFFECTION_LEVELS: 'RELATIONSHIP_LEVELS',
  MILESTONES: 'RELATIONSHIP_LEVELS',
  MID_GAME_EVENTS: 'MID_GAME_EVENTS',
  EVENTS: 'MID_GAME_EVENTS',
  EVENT_WIN: 'EVENT_WIN',
  EVENT_LOSE: 'EVENT_LOSE',
  EVENT_DRAW: 'EVENT_DRAW',
  CHAT_TAUNT: 'CHAT_TAUNT',
  DIALOGUE_CHAT_TAUNT: 'CHAT_TAUNT',
  CHAT_PLEAD: 'CHAT_PLEAD',
  DIALOGUE_CHAT_PLEAD: 'CHAT_PLEAD',
  CHAT_COMPLIMENT: 'CHAT_COMPLIMENT',
  DIALOGUE_CHAT_COMPLIMENT: 'CHAT_COMPLIMENT',
  CHAT_ACTION: 'CHAT_ACTION',
  DIALOGUE_CHAT_ACTION: 'CHAT_ACTION',
  CHAT_CASUAL: 'CHAT_CASUAL',
  DIALOGUE_CHAT_CASUAL: 'CHAT_CASUAL',
  // Turn 6 optional narrative blocks
  BLUFF_LINES: 'BLUFF_LINES',
  MINDGAME_LINES: 'BLUFF_LINES',
  FRACTURED_LINES: 'FRACTURED_LINES',
  RIFT_LINES: 'FRACTURED_LINES',
  REMATCH_LINES: 'REMATCH_LINES',
  // Separated interactive menus & per-character skins
  SPEECH_MENU: 'SPEECH_MENU',
  ACTION_MENU: 'ACTION_MENU',
  SKINS: 'SKINS',
  SKIN: 'SKINS'
};

const VALID_EFFECTS: Set<MidGameEffectType> = new Set([
  'focus_drop',
  'focus_boost',
  'aggressive',
  'tea_break',
  'blunder_spike',
  'calm_reset'
]);

const VALID_MOODS: Set<BotMoodType> = new Set([
  'calm',
  'hurt',
  'flustered',
  'hyped',
  'annoyed'
]);

export interface ParsedWaifuDraft {
  name: string;
  elo: number;
  role: string;
  personality: string;
  description: string;
  dialogues: WaifuDialogues;
  eventChance?: number;
  eventCooldown?: number;
  cgImages?: {
    WIN?: string;
    LOSE?: string;
    DRAW?: string;
  };
  relationshipLevels?: RelationshipMilestone[];
  midGameEvents?: MidGameEventDef[];
  endEvents?: EndGameEventsMap;
  chatDialogues?: Partial<ChatDialogues>;
  borderStyle?: string;
  pageBgPreset?: string;
  bluffLines?: string[];
  fracturedLines?: string[];
  rematchLines?: string[];
  speechMenu?: InteractionMenuItem[];
  actionMenu?: InteractionMenuItem[];
  skins?: WaifuSkinConfig[];
}

const VALID_SPEECH_TONES: Set<string> = new Set([
  'taunt', 'compliment', 'plead', 'soothe', 'tease', 'probe', 'invite', 'mindgame'
]);
const VALID_ACTION_TONES: Set<string> = new Set([
  'taunt', 'intimate', 'tense', 'board', 'breath'
]);
const VALID_PIECE_PRESETS: Set<string> = new Set([
  'classic', 'neo', 'gothic', 'minimal', 'brass_ivory', 'glass'
]);

function isAttachableMediaRef(val: string): boolean {
  const s = val.trim();
  return (
    s.startsWith('http://') ||
    s.startsWith('https://') ||
    s.startsWith('data:') ||
    s.startsWith('idb:') ||
    s.startsWith('/')
  );
}

function parseMenuLine(
  line: string,
  kind: 'speech' | 'action',
  index: number
): InteractionMenuItem | null {
  // Format: id | tone | label | text | unlockLevel | moodEffect | affectionDelta | bluffChanceMod | eventTriggerBoost | fracturedOnly
  const parts = line.split('|').map((p) => p.trim());
  if (parts.length < 4) return null;
  const rawTone = parts[1].toLowerCase();
  const tone =
    kind === 'speech'
      ? (VALID_SPEECH_TONES.has(rawTone) ? rawTone : 'probe') as SpeechTone
      : (VALID_ACTION_TONES.has(rawTone) ? rawTone : 'board') as ActionTone;
  const rawLevel = Number.parseInt(parts[4] || '1', 10);
  const unlockLevel = (Number.isFinite(rawLevel) ? Math.max(1, Math.min(5, rawLevel)) : 1) as 1 | 2 | 3 | 4 | 5;
  const rawMood = (parts[5] || '').toLowerCase() as BotMoodType;
  const moodEffect = VALID_MOODS.has(rawMood) ? rawMood : undefined;
  const rawAff = Number.parseInt(parts[6] || '0', 10);
  const rawBluff = Number.parseFloat(parts[7] || '0');
  const rawEv = Number.parseFloat(parts[8] || '0');
  const rawFrac = (parts[9] || '').toLowerCase();
  const fracturedOnly = rawFrac === 'fractured' || rawFrac === 'true' || rawFrac === '1' || rawFrac === 'ran_nut';

  return {
    id: parts[0] || `${kind}_txt_${index + 1}`,
    kind,
    tone,
    label: parts[2] || `Lựa chọn ${index + 1}`,
    text: parts[3],
    unlockLevel,
    moodEffect,
    moodTurns: moodEffect ? 2 : undefined,
    affectionDelta: Number.isFinite(rawAff) ? rawAff : 0,
    bluffChanceMod: Number.isFinite(rawBluff) ? Math.max(-0.3, Math.min(0.4, rawBluff)) : undefined,
    eventTriggerBoost: Number.isFinite(rawEv) ? Math.max(0, Math.min(0.35, rawEv)) : undefined,
    fracturedOnly: fracturedOnly || undefined
  };
}

function applySkinKey(target: WaifuSkinConfig, key: string, val: string) {
  const clean = val.trim();
  if (!clean) return;
  switch (key) {
    case 'SKIN_NAME':
      target.name = clean;
      break;
    case 'SKIN_ACCENT':
      target.accentColor = clean;
      break;
    case 'SKIN_FRAME_BORDER':
      target.frameBorderColor = clean;
      break;
    case 'SKIN_ARTWORK':
      target.artworkImage = clean;
      if (!isAttachableMediaRef(clean)) {
        target.missingMediaRefs = Array.from(new Set([...(target.missingMediaRefs ?? []), `ARTWORK:${clean}`]));
      }
      break;
    case 'SKIN_AVATAR':
      target.avatarImage = clean;
      if (!isAttachableMediaRef(clean)) {
        target.missingMediaRefs = Array.from(new Set([...(target.missingMediaRefs ?? []), `AVATAR:${clean}`]));
      }
      break;
    case 'SKIN_THEME': {
      // Allow single preset id or comma-separated pageBg,board,piece
      const segs = clean.split(',').map((s) => s.trim()).filter(Boolean);
      if (segs[0]) target.recommendedPageBgPreset = segs[0];
      if (segs[1]) target.recommendedBoardPreset = segs[1];
      if (segs[2] && VALID_PIECE_PRESETS.has(segs[2])) {
        target.recommendedPiecePreset = segs[2] as PiecePresetId;
      }
      break;
    }
    case 'SKIN_CG_WIN':
      target.cgImages = { ...(target.cgImages ?? {}), WIN: clean };
      if (!isAttachableMediaRef(clean)) {
        target.missingMediaRefs = Array.from(new Set([...(target.missingMediaRefs ?? []), `CG_WIN:${clean}`]));
      }
      break;
    case 'SKIN_CG_LOSE':
      target.cgImages = { ...(target.cgImages ?? {}), LOSE: clean };
      if (!isAttachableMediaRef(clean)) {
        target.missingMediaRefs = Array.from(new Set([...(target.missingMediaRefs ?? []), `CG_LOSE:${clean}`]));
      }
      break;
    case 'SKIN_CG_DRAW':
      target.cgImages = { ...(target.cgImages ?? {}), DRAW: clean };
      if (!isAttachableMediaRef(clean)) {
        target.missingMediaRefs = Array.from(new Set([...(target.missingMediaRefs ?? []), `CG_DRAW:${clean}`]));
      }
      break;
    case 'SKIN_LOCK_LEVEL': {
      const lv = Number.parseInt(clean.replace(/[^\d]/g, ''), 10);
      if (Number.isFinite(lv)) target.unlockLevel = Math.max(1, Math.min(5, lv));
      break;
    }
    case 'SKIN_TONE':
      target.dialogueToneLabel = clean;
      break;
    default:
      break;
  }
}

export function clampElo(elo: number): number {
  if (!Number.isFinite(elo)) return 1000;
  return Math.max(400, Math.min(3000, Math.round(elo)));
}

function parseRelationshipLine(line: string, index: number): RelationshipMilestone | null {
  // Format: level | name | threshold | description | greeting | attitude | optional_cg
  const parts = line.split('|').map((p) => p.trim());
  if (parts.length < 3) return null;
  const levelNum = Number.parseInt(parts[0], 10);
  const level = Number.isFinite(levelNum) && levelNum >= 1 && levelNum <= 5 ? levelNum : index + 1;
  const name = parts[1] || DEFAULT_RELATIONSHIP_LEVELS[Math.min(4, level - 1)].name;
  const threshold = Number.parseInt(parts[2].replace(/[^\d]/g, ''), 10);
  return {
    level,
    name,
    threshold: Number.isFinite(threshold) ? Math.max(0, threshold) : index * 50,
    description: parts[3] || '',
    greeting: parts[4] || '',
    attitude: parts[5] || 'Tự nhiên',
    cgImage: parts[6] || undefined
  };
}

function parseMidGameEventLine(line: string, index: number): MidGameEventDef | null {
  // Format: id | title | effectType | eloDelta | durationTurns | description | dialogue | optional_affection | optional_mood
  const parts = line.split('|').map((p) => p.trim());
  if (parts.length < 5) return null;
  const rawEffect = parts[2] as MidGameEffectType;
  const effectType: MidGameEffectType = VALID_EFFECTS.has(rawEffect) ? rawEffect : 'focus_drop';
  const eloDelta = Number.parseInt(parts[3], 10);
  const durationTurns = Number.parseInt(parts[4], 10);
  const rawAff = parts[7] !== undefined ? Number.parseInt(parts[7], 10) : 0;
  const rawMood = parts[8] as BotMoodType | undefined;

  return {
    id: parts[0] || `event_${index + 1}`,
    title: parts[1] || `Sự kiện ${index + 1}`,
    effectType,
    eloDelta: Number.isFinite(eloDelta) ? eloDelta : 0,
    durationTurns: Number.isFinite(durationTurns) ? Math.max(1, Math.min(6, durationTurns)) : 2,
    description: parts[5] || '',
    dialogue: parts[6] || parts[5] || 'Một tình huống bất ngờ vừa xảy ra!',
    affectionDelta: Number.isFinite(rawAff) && rawAff !== 0 ? rawAff : undefined,
    moodOverride: rawMood && VALID_MOODS.has(rawMood) ? rawMood : undefined,
    attackBias: effectType === 'aggressive' ? 36 : undefined,
    blunderBonus: effectType === 'blunder_spike' ? 0.16 : undefined
  };
}

function parseEndEventLine(line: string, existing?: { title: string; dialogue: string; cgImage?: string }) {
  // Format: title | dialogue | optional_cg
  const parts = line.split('|').map((p) => p.trim());
  if (parts.length >= 2) {
    return {
      title: parts[0] || existing?.title || 'Khoảnh khắc đặc biệt',
      dialogue: parts[1] || existing?.dialogue || '',
      cgImage: parts[2] || existing?.cgImage
    };
  }
  if (!existing) {
    return {
      title: 'Khoảnh khắc đặc biệt',
      dialogue: line
    };
  }
  return existing;
}

/**
 * Backward-compatible .txt v2 parser supporting legacy sheets and extended
 * relationship milestones, mid-game events, end-game CG events, and chat pools.
 */
export function parseWaifuTxt(rawText: string): ParsedWaifuDraft {
  const lines = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');

  let name = '';
  let elo = 1000;
  let role = '';
  let personality = '';
  let description = '';
  let eventChance: number | undefined;
  let eventCooldown: number | undefined;
  let borderStyle: string | undefined;
  let pageBgPreset: string | undefined;
  const cgImages: { WIN?: string; LOSE?: string; DRAW?: string } = {};
  const dialogues = EMPTY_DIALOGUES();
  const chatDialogues = EMPTY_CHAT_DIALOGUES();
  const relationshipLevels: RelationshipMilestone[] = [];
  const midGameEvents: MidGameEventDef[] = [];
  const endEvents: EndGameEventsMap = {};
  const bluffLines: string[] = [];
  const fracturedLines: string[] = [];
  const rematchLines: string[] = [];
  const speechMenu: InteractionMenuItem[] = [];
  const actionMenu: InteractionMenuItem[] = [];
  const skins: WaifuSkinConfig[] = [];
  let currentSkin: WaifuSkinConfig | null = null;

  let currentSection: AnySection | null = null;
  let readingDescription = false;

  for (const originalLine of lines) {
    const trimmed = originalLine.trim();

    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) {
      continue;
    }

    const namedSkinMatch = trimmed.match(/^\[SKIN\s*:\s*(.+)\]$/i);
    if (namedSkinMatch) {
      const skinName = namedSkinMatch[1].trim() || `Ngoại trang ${skins.length + 1}`;
      currentSkin = {
        id: `skin_txt_${skins.length + 1}`,
        name: skinName,
        unlockLevel: 1
      };
      skins.push(currentSkin);
      currentSection = 'SKINS';
      readingDescription = false;
      continue;
    }

    const sectionMatch = trimmed.match(/^\[([A-Za-z0-9_]+)\]$/);
    if (sectionMatch) {
      const key = sectionMatch[1].toUpperCase();
      currentSection = SECTION_MAP[key] ?? null;
      if (currentSection !== 'SKINS') {
        currentSkin = null;
      } else if (!currentSkin && key === 'SKINS') {
        currentSkin = null;
      }
      readingDescription = false;
      continue;
    }

    if (currentSection) {
      const extMetaMatch = trimmed.match(/^(EVENT_CHANCE|EVENT_COOLDOWN|CG_WIN|CG_LOSE|CG_DRAW)\s*[:=]\s*(.*)$/i);
      if (extMetaMatch) {
        const key = extMetaMatch[1].toUpperCase();
        const val = extMetaMatch[2].trim();
        if (key === 'EVENT_CHANCE') {
          const num = Number.parseFloat(val.replace('%', '').trim());
          if (Number.isFinite(num)) {
            eventChance = val.includes('%') || num > 1 ? Math.max(0, Math.min(1, num / 100)) : Math.max(0, Math.min(1, num));
          }
        } else if (key === 'EVENT_COOLDOWN') {
          const num = Number.parseInt(val.replace(/[^\d]/g, ''), 10);
          if (Number.isFinite(num)) {
            eventCooldown = Math.max(1, Math.min(12, num));
          }
        } else if (key === 'CG_WIN' && val) {
          cgImages.WIN = val;
        } else if (key === 'CG_LOSE' && val) {
          cgImages.LOSE = val;
        } else if (key === 'CG_DRAW' && val) {
          cgImages.DRAW = val;
        }
        continue;
      }

      const cleanedLine = trimmed.replace(/^[-*•]\s*/, '').trim();
      if (!cleanedLine) continue;

      if (currentSection === 'SKINS') {
        const skinKvMatch = trimmed.match(/^(SKIN_[A-Z0-9_]+)\s*[:=]\s*(.*)$/i);
        if (skinKvMatch) {
          const skKey = skinKvMatch[1].toUpperCase();
          const skVal = skinKvMatch[2].trim();
          if (!currentSkin || skKey === 'SKIN_NAME') {
            if (skKey === 'SKIN_NAME' && currentSkin && currentSkin.name && (currentSkin.artworkImage || currentSkin.accentColor || currentSkin.avatarImage || currentSkin.cgImages)) {
              currentSkin = {
                id: `skin_txt_${skins.length + 1}`,
                name: skVal || `Ngoại trang ${skins.length + 1}`,
                unlockLevel: 1
              };
              skins.push(currentSkin);
              continue;
            }
            if (!currentSkin) {
              currentSkin = {
                id: `skin_txt_${skins.length + 1}`,
                name: skKey === 'SKIN_NAME' && skVal ? skVal : `Ngoại trang ${skins.length + 1}`,
                unlockLevel: 1
              };
              skins.push(currentSkin);
            }
          }
          applySkinKey(currentSkin, skKey, skVal);
          continue;
        }
        // Compact pipe line inside [SKINS]: name | accent | theme | artwork | avatar | lockLevel | tone
        const pipeParts = cleanedLine.split('|').map((p) => p.trim());
        if (pipeParts.length >= 2) {
          const item: WaifuSkinConfig = {
            id: `skin_txt_${skins.length + 1}`,
            name: pipeParts[0] || `Ngoại trang ${skins.length + 1}`,
            unlockLevel: 1
          };
          if (pipeParts[1]) applySkinKey(item, 'SKIN_ACCENT', pipeParts[1]);
          if (pipeParts[2]) applySkinKey(item, 'SKIN_THEME', pipeParts[2]);
          if (pipeParts[3]) applySkinKey(item, 'SKIN_ARTWORK', pipeParts[3]);
          if (pipeParts[4]) applySkinKey(item, 'SKIN_AVATAR', pipeParts[4]);
          if (pipeParts[5]) applySkinKey(item, 'SKIN_LOCK_LEVEL', pipeParts[5]);
          if (pipeParts[6]) applySkinKey(item, 'SKIN_TONE', pipeParts[6]);
          skins.push(item);
          currentSkin = item;
        }
        continue;
      }

      if (currentSection === 'SPEECH_MENU') {
        const parsed = parseMenuLine(cleanedLine, 'speech', speechMenu.length);
        if (parsed) speechMenu.push(parsed);
      } else if (currentSection === 'ACTION_MENU') {
        const parsed = parseMenuLine(cleanedLine, 'action', actionMenu.length);
        if (parsed) actionMenu.push(parsed);
      } else if (currentSection === 'RELATIONSHIP_LEVELS') {
        const parsed = parseRelationshipLine(cleanedLine, relationshipLevels.length);
        if (parsed) relationshipLevels.push(parsed);
      } else if (currentSection === 'MID_GAME_EVENTS') {
        const parsed = parseMidGameEventLine(cleanedLine, midGameEvents.length);
        if (parsed) midGameEvents.push(parsed);
      } else if (currentSection === 'EVENT_WIN') {
        endEvents.WIN = parseEndEventLine(cleanedLine, endEvents.WIN);
      } else if (currentSection === 'EVENT_LOSE') {
        endEvents.LOSE = parseEndEventLine(cleanedLine, endEvents.LOSE);
      } else if (currentSection === 'EVENT_DRAW') {
        endEvents.DRAW = parseEndEventLine(cleanedLine, endEvents.DRAW);
      } else if (currentSection === 'BLUFF_LINES') {
        bluffLines.push(cleanedLine);
      } else if (currentSection === 'FRACTURED_LINES') {
        fracturedLines.push(cleanedLine);
      } else if (currentSection === 'REMATCH_LINES') {
        rematchLines.push(cleanedLine);
      } else if (currentSection in chatDialogues) {
        chatDialogues[currentSection as keyof ChatDialogues].push(cleanedLine);
      } else if (currentSection in dialogues) {
        dialogues[currentSection as DialogueCategory].push(cleanedLine);
      }
      continue;
    }

    const metaMatch = trimmed.match(/^([A-Za-z0-9_]+)\s*[:=]\s*(.*)$/);
    if (metaMatch) {
      const key = metaMatch[1].toUpperCase();
      const val = metaMatch[2].trim();
      readingDescription = false;

      switch (key) {
        case 'NAME':
          name = val;
          break;
        case 'ELO': {
          const parsed = Number.parseInt(val.replace(/[^\d]/g, ''), 10);
          if (!Number.isNaN(parsed)) {
            elo = clampElo(parsed);
          }
          break;
        }
        case 'ROLE':
          role = val;
          break;
        case 'PERSONALITY':
          personality = val;
          break;
        case 'DESCRIPTION':
          description = val;
          readingDescription = true;
          break;
        case 'EVENT_CHANCE': {
          const num = Number.parseFloat(val.replace('%', '').trim());
          if (Number.isFinite(num)) {
            eventChance = val.includes('%') || num > 1 ? Math.max(0, Math.min(1, num / 100)) : Math.max(0, Math.min(1, num));
          }
          break;
        }
        case 'EVENT_COOLDOWN': {
          const num = Number.parseInt(val.replace(/[^\d]/g, ''), 10);
          if (Number.isFinite(num)) {
            eventCooldown = Math.max(1, Math.min(12, num));
          }
          break;
        }
        case 'CG_WIN':
          if (val) cgImages.WIN = val;
          break;
        case 'CG_LOSE':
          if (val) cgImages.LOSE = val;
          break;
        case 'CG_DRAW':
          if (val) cgImages.DRAW = val;
          break;
        case 'BORDER_STYLE':
        case 'AVATAR_BORDER':
          if (val) borderStyle = val;
          break;
        case 'PAGE_BG':
        case 'WALLPAPER_PRESET':
          if (val) pageBgPreset = val;
          break;
        default:
          break;
      }
    } else if (readingDescription) {
      description = description ? `${description} ${trimmed}` : trimmed;
    }
  }

  const hasChat = Object.values(chatDialogues).some((arr) => arr.length > 0);
  const hasCg = Boolean(cgImages.WIN || cgImages.LOSE || cgImages.DRAW);
  const hasEndEvents = Boolean(endEvents.WIN || endEvents.LOSE || endEvents.DRAW);

  return {
    name,
    elo,
    role,
    personality,
    description,
    dialogues,
    eventChance,
    eventCooldown,
    cgImages: hasCg ? cgImages : undefined,
    relationshipLevels: relationshipLevels.length > 0 ? relationshipLevels : undefined,
    midGameEvents: midGameEvents.length > 0 ? midGameEvents : undefined,
    endEvents: hasEndEvents ? endEvents : undefined,
    chatDialogues: hasChat ? chatDialogues : undefined,
    borderStyle,
    pageBgPreset,
    bluffLines: bluffLines.length > 0 ? bluffLines : undefined,
    fracturedLines: fracturedLines.length > 0 ? fracturedLines : undefined,
    rematchLines: rematchLines.length > 0 ? rematchLines : undefined,
    speechMenu: speechMenu.length > 0 ? speechMenu : undefined,
    actionMenu: actionMenu.length > 0 ? actionMenu : undefined,
    skins: skins.length > 0 ? skins : undefined
  };
}

export function formatWaifuTxt(waifu: WaifuCharacter | ParsedWaifuDraft): string {
  const sections: Array<[string, DialogueCategory]> = [
    ['DIALOGUE_START', 'START'],
    ['DIALOGUE_PLAYER_GOOD_MOVE', 'PLAYER_GOOD_MOVE'],
    ['DIALOGUE_PLAYER_BLUNDER', 'PLAYER_BLUNDER'],
    ['DIALOGUE_CHECK', 'CHECK'],
    ['DIALOGUE_CAPTURE', 'CAPTURE'],
    ['DIALOGUE_WIN', 'WIN'],
    ['DIALOGUE_LOSE', 'LOSE'],
    ['DIALOGUE_DRAW', 'DRAW']
  ];

  const headerLines = [
    `NAME: ${waifu.name}`,
    `ELO: ${waifu.elo}`,
    `ROLE: ${waifu.role}`,
    `PERSONALITY: ${waifu.personality}`,
    `DESCRIPTION: ${waifu.description}`,
    `EVENT_CHANCE: ${waifu.eventChance ?? 0.16}`,
    `EVENT_COOLDOWN: ${waifu.eventCooldown ?? 3}`
  ];

  if (waifu.cgImages?.WIN && !waifu.cgImages.WIN.startsWith('idb:') && !waifu.cgImages.WIN.startsWith('data:')) {
    headerLines.push(`CG_WIN: ${waifu.cgImages.WIN}`);
  }
  if (waifu.cgImages?.LOSE && !waifu.cgImages.LOSE.startsWith('idb:') && !waifu.cgImages.LOSE.startsWith('data:')) {
    headerLines.push(`CG_LOSE: ${waifu.cgImages.LOSE}`);
  }
  if (waifu.cgImages?.DRAW && !waifu.cgImages.DRAW.startsWith('idb:') && !waifu.cgImages.DRAW.startsWith('data:')) {
    headerLines.push(`CG_DRAW: ${waifu.cgImages.DRAW}`);
  }
  if (waifu.borderStyle) {
    headerLines.push(`BORDER_STYLE: ${waifu.borderStyle}`);
  }
  if (waifu.pageBgPreset) {
    headerLines.push(`PAGE_BG: ${waifu.pageBgPreset}`);
  }

  const bodyBlocks = sections.map(([tag, key]) => {
    const entries = waifu.dialogues[key] ?? [];
    return `[${tag}]\n${entries.join('\n')}`;
  });

  const relLevels = waifu.relationshipLevels ?? DEFAULT_RELATIONSHIP_LEVELS;
  bodyBlocks.push(
    `[RELATIONSHIP_LEVELS]\n${relLevels
      .map(
        (lv) =>
          `${lv.level} | ${lv.name} | ${lv.threshold} | ${lv.description} | ${lv.greeting} | ${lv.attitude}`
      )
      .join('\n')}`
  );

  const midEvents = waifu.midGameEvents ?? DEFAULT_MID_GAME_EVENTS;
  bodyBlocks.push(
    `[MID_GAME_EVENTS]\n${midEvents
      .map(
        (ev) =>
          `${ev.id} | ${ev.title} | ${ev.effectType} | ${ev.eloDelta} | ${ev.durationTurns} | ${ev.description} | ${ev.dialogue} | ${ev.affectionDelta ?? 0} | ${ev.moodOverride ?? 'calm'}`
      )
      .join('\n')}`
  );

  if (waifu.endEvents?.WIN) {
    bodyBlocks.push(`[EVENT_WIN]\n${waifu.endEvents.WIN.title} | ${waifu.endEvents.WIN.dialogue}`);
  }
  if (waifu.endEvents?.LOSE) {
    bodyBlocks.push(`[EVENT_LOSE]\n${waifu.endEvents.LOSE.title} | ${waifu.endEvents.LOSE.dialogue}`);
  }
  if (waifu.endEvents?.DRAW) {
    bodyBlocks.push(`[EVENT_DRAW]\n${waifu.endEvents.DRAW.title} | ${waifu.endEvents.DRAW.dialogue}`);
  }

  const chatMap: Array<keyof ChatDialogues> = [
    'CHAT_TAUNT',
    'CHAT_PLEAD',
    'CHAT_COMPLIMENT',
    'CHAT_ACTION',
    'CHAT_CASUAL'
  ];
  for (const key of chatMap) {
    const lines = waifu.chatDialogues?.[key] ?? DEFAULT_CHAT_DIALOGUES[key];
    bodyBlocks.push(`[${key}]\n${lines.join('\n')}`);
  }

  if (waifu.bluffLines?.length) {
    bodyBlocks.push(`[BLUFF_LINES]\n${waifu.bluffLines.join('\n')}`);
  }
  if (waifu.fracturedLines?.length) {
    bodyBlocks.push(`[FRACTURED_LINES]\n${waifu.fracturedLines.join('\n')}`);
  }
  if (waifu.rematchLines?.length) {
    bodyBlocks.push(`[REMATCH_LINES]\n${waifu.rematchLines.join('\n')}`);
  }

  if (waifu.speechMenu?.length) {
    bodyBlocks.push(
      `[SPEECH_MENU]\n${waifu.speechMenu
        .map(
          (it) =>
            `${it.id} | ${it.tone} | ${it.label} | ${it.text} | ${it.unlockLevel} | ${it.moodEffect ?? 'calm'} | ${it.affectionDelta} | ${it.bluffChanceMod ?? 0} | ${it.eventTriggerBoost ?? 0}${it.fracturedOnly ? ' | fractured' : ''}`
        )
        .join('\n')}`
    );
  }
  if (waifu.actionMenu?.length) {
    bodyBlocks.push(
      `[ACTION_MENU]\n${waifu.actionMenu
        .map(
          (it) =>
            `${it.id} | ${it.tone} | ${it.label} | ${it.text} | ${it.unlockLevel} | ${it.moodEffect ?? 'calm'} | ${it.affectionDelta} | ${it.bluffChanceMod ?? 0} | ${it.eventTriggerBoost ?? 0}${it.fracturedOnly ? ' | fractured' : ''}`
        )
        .join('\n')}`
    );
  }
  if (waifu.skins?.length) {
    for (const sk of waifu.skins) {
      if (sk.isDefault && sk.id === 'default') continue;
      const skLines: string[] = [`[SKIN: ${sk.name}]`];
      if (sk.accentColor) skLines.push(`SKIN_ACCENT: ${sk.accentColor}`);
      if (sk.frameBorderColor) skLines.push(`SKIN_FRAME_BORDER: ${sk.frameBorderColor}`);
      const themeParts = [
        sk.recommendedPageBgPreset || '',
        sk.recommendedBoardPreset || '',
        sk.recommendedPiecePreset || ''
      ];
      if (themeParts.some(Boolean)) skLines.push(`SKIN_THEME: ${themeParts.join(', ')}`);
      if (sk.artworkImage && !sk.artworkImage.startsWith('idb:') && !sk.artworkImage.startsWith('data:')) {
        skLines.push(`SKIN_ARTWORK: ${sk.artworkImage}`);
      }
      if (sk.avatarImage && !sk.avatarImage.startsWith('idb:') && !sk.avatarImage.startsWith('data:')) {
        skLines.push(`SKIN_AVATAR: ${sk.avatarImage}`);
      }
      if (sk.cgImages?.WIN && !sk.cgImages.WIN.startsWith('idb:') && !sk.cgImages.WIN.startsWith('data:')) {
        skLines.push(`SKIN_CG_WIN: ${sk.cgImages.WIN}`);
      }
      if (sk.cgImages?.LOSE && !sk.cgImages.LOSE.startsWith('idb:') && !sk.cgImages.LOSE.startsWith('data:')) {
        skLines.push(`SKIN_CG_LOSE: ${sk.cgImages.LOSE}`);
      }
      if (sk.cgImages?.DRAW && !sk.cgImages.DRAW.startsWith('idb:') && !sk.cgImages.DRAW.startsWith('data:')) {
        skLines.push(`SKIN_CG_DRAW: ${sk.cgImages.DRAW}`);
      }
      if (sk.unlockLevel && sk.unlockLevel > 1) skLines.push(`SKIN_LOCK_LEVEL: ${sk.unlockLevel}`);
      if (sk.dialogueToneLabel) skLines.push(`SKIN_TONE: ${sk.dialogueToneLabel}`);
      bodyBlocks.push(skLines.join('\n'));
    }
  }

  return `${headerLines.join('\n')}\n\n${bodyBlocks.join('\n\n')}\n`;
}

export interface WaifuValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateWaifuDraft(draft: ParsedWaifuDraft): WaifuValidationResult {
  const errors: Record<string, string> = {};

  if (!draft.name.trim()) {
    errors.name = 'Vui lòng nhập tên đối thủ.';
  } else if (draft.name.trim().length > 48) {
    errors.name = 'Tên đối thủ tối đa 48 ký tự.';
  }

  if (!Number.isFinite(draft.elo) || draft.elo < 400 || draft.elo > 3000) {
    errors.elo = 'ELO phải nằm trong khoảng từ 400 đến 3000.';
  }

  if (!draft.role.trim()) {
    errors.role = 'Vui lòng nhập vai vế / danh hiệu.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export interface TxtValidationIssue {
  line: number;
  severity: 'error' | 'warning';
  message: string;
  raw: string;
}

export interface DetailedTxtValidationResult {
  draft: ParsedWaifuDraft;
  valid: boolean;
  issues: TxtValidationIssue[];
}

/**
 * Performs line-by-line validation on a Waifu .txt sheet so users can pinpoint
 * and fix malformed tags, out-of-range ELO, or invalid pipe-separated fields immediately.
 */
export function validateWaifuTxtDetailed(rawText: string): DetailedTxtValidationResult {
  const draft = parseWaifuTxt(rawText);
  const lines = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const issues: TxtValidationIssue[] = [];
  let currentSection: AnySection | null = null;
  let hasEloLine = false;
  let nameLineNum = 0;

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) continue;

    const namedSkinMatch = trimmed.match(/^\[SKIN\s*:\s*(.+)\]$/i);
    if (namedSkinMatch) {
      currentSection = 'SKINS';
      continue;
    }

    const sectionMatch = trimmed.match(/^\[([A-Za-z0-9_]+)\]$/);
    if (sectionMatch) {
      const key = sectionMatch[1].toUpperCase();
      if (!(key in SECTION_MAP)) {
        issues.push({
          line: lineNo,
          severity: 'warning',
          message: `Thẻ [${key}] không được nhận diện — nội dung bên dưới sẽ bị bỏ qua.`,
          raw: trimmed
        });
        currentSection = null;
      } else {
        currentSection = SECTION_MAP[key];
      }
      continue;
    }

    if (trimmed.startsWith('[') && !trimmed.endsWith(']')) {
      issues.push({
        line: lineNo,
        severity: 'error',
        message: 'Cú pháp tiêu đề mục thiếu dấu ngoặc đóng "]".',
        raw: trimmed
      });
      continue;
    }

    if (currentSection) {
      if (currentSection === 'SKINS') {
        const kv = trimmed.match(/^(SKIN_[A-Z0-9_]+)\s*[:=]\s*(.*)$/i);
        if (kv) {
          const skKey = kv[1].toUpperCase();
          const skVal = kv[2].trim();
          if (
            (skKey === 'SKIN_ARTWORK' ||
              skKey === 'SKIN_AVATAR' ||
              skKey === 'SKIN_CG_WIN' ||
              skKey === 'SKIN_CG_LOSE' ||
              skKey === 'SKIN_CG_DRAW') &&
            skVal &&
            !isAttachableMediaRef(skVal)
          ) {
            issues.push({
              line: lineNo,
              severity: 'warning',
              message: `Đường dẫn ảnh "${skVal}" chưa có trong bộ nhớ trình duyệt — vẫn giữ metadata skin để bạn gắn file thủ công sau.`,
              raw: trimmed
            });
          }
          continue;
        }
      }
      if (/^(EVENT_CHANCE|EVENT_COOLDOWN|CG_WIN|CG_LOSE|CG_DRAW)\s*[:=]/i.test(trimmed)) {
        continue;
      }
      const cleaned = trimmed.replace(/^[-*•]\s*/, '').trim();
      if (!cleaned) continue;

      if (currentSection === 'SPEECH_MENU' || currentSection === 'ACTION_MENU') {
        const parts = cleaned.split('|').map((p) => p.trim());
        if (parts.length < 4) {
          issues.push({
            line: lineNo,
            severity: 'warning',
            message: `Mục [${currentSection}] cần ít nhất 4 cột "|": id | tone | nhãn | nội dung.`,
            raw: trimmed
          });
        }
        continue;
      }

      if (currentSection === 'RELATIONSHIP_LEVELS') {
        const parts = cleaned.split('|').map((p) => p.trim());
        if (parts.length < 3) {
          issues.push({
            line: lineNo,
            severity: 'error',
            message: 'Mốc thân mật cần ít nhất 3 cột cách nhau bằng "|": level | tên | điểm.',
            raw: trimmed
          });
        } else {
          const lv = Number.parseInt(parts[0], 10);
          const pts = Number.parseInt(parts[2].replace(/[^\d]/g, ''), 10);
          if (!Number.isFinite(lv) || lv < 1 || lv > 5) {
            issues.push({
              line: lineNo,
              severity: 'warning',
              message: 'Cấp mốc thân mật nên nằm trong khoảng 1–5.',
              raw: trimmed
            });
          }
          if (!Number.isFinite(pts)) {
            issues.push({
              line: lineNo,
              severity: 'error',
              message: 'Cột điểm ngưỡng thân mật không hợp lệ (cần số nguyên >= 0).',
              raw: trimmed
            });
          }
        }
      } else if (currentSection === 'MID_GAME_EVENTS') {
        const parts = cleaned.split('|').map((p) => p.trim());
        if (parts.length < 5) {
          issues.push({
            line: lineNo,
            severity: 'error',
            message: 'Sự kiện giữa ván cần ít nhất 5 cột "|": id | tên | effectType | eloDelta | số lượt.',
            raw: trimmed
          });
        } else {
          const eff = parts[2] as MidGameEffectType;
          if (!VALID_EFFECTS.has(eff)) {
            issues.push({
              line: lineNo,
              severity: 'warning',
              message: `effectType "${eff}" không hợp lệ (dùng: ${Array.from(VALID_EFFECTS).join(', ')}).`,
              raw: trimmed
            });
          }
          const delta = Number.parseInt(parts[3], 10);
          if (!Number.isFinite(delta)) {
            issues.push({
              line: lineNo,
              severity: 'error',
              message: 'eloDelta phải là số nguyên (ví dụ: -120 hoặc +80).',
              raw: trimmed
            });
          }
          const turns = Number.parseInt(parts[4], 10);
          if (!Number.isFinite(turns) || turns < 1 || turns > 6) {
            issues.push({
              line: lineNo,
              severity: 'warning',
              message: 'Số lượt hiệu lực nên nằm trong khoảng 1–6.',
              raw: trimmed
            });
          }
          const mood = parts[8] as BotMoodType | undefined;
          if (mood && !VALID_MOODS.has(mood)) {
            issues.push({
              line: lineNo,
              severity: 'warning',
              message: `moodOverride "${mood}" không hợp lệ (dùng: ${Array.from(VALID_MOODS).join(', ')}).`,
              raw: trimmed
            });
          }
        }
      } else if (currentSection === 'EVENT_WIN' || currentSection === 'EVENT_LOSE' || currentSection === 'EVENT_DRAW') {
        const parts = cleaned.split('|').map((p) => p.trim());
        if (parts.length < 2) {
          issues.push({
            line: lineNo,
            severity: 'warning',
            message: 'Sự kiện cuối ván nên theo dạng: tiêu đề | lời thoại | (tùy chọn) CG.',
            raw: trimmed
          });
        }
      }
      continue;
    }

    const metaMatch = trimmed.match(/^([A-Za-z0-9_]+)\s*[:=]\s*(.*)$/);
    if (metaMatch) {
      const key = metaMatch[1].toUpperCase();
      const val = metaMatch[2].trim();
      if (key === 'NAME') {
        nameLineNum = lineNo;
        if (!val) {
          issues.push({ line: lineNo, severity: 'error', message: 'Trường NAME đang bỏ trống.', raw: trimmed });
        }
      } else if (key === 'ELO') {
        hasEloLine = true;
        const parsed = Number.parseInt(val.replace(/[^\d-]/g, ''), 10);
        if (!Number.isFinite(parsed)) {
          issues.push({ line: lineNo, severity: 'error', message: 'ELO không phải là số hợp lệ.', raw: trimmed });
        } else if (parsed < 400 || parsed > 3000) {
          issues.push({
            line: lineNo,
            severity: 'warning',
            message: `ELO ${parsed} ngoài khoảng 400–3000 (sẽ tự giới hạn thành ${clampElo(parsed)}).`,
            raw: trimmed
          });
        }
      } else if (key === 'ROLE' && !val) {
        issues.push({ line: lineNo, severity: 'error', message: 'Trường ROLE đang bỏ trống.', raw: trimmed });
      }
    }
  }

  if (!draft.name.trim()) {
    issues.unshift({
      line: nameLineNum || 1,
      severity: 'error',
      message: 'Thiếu trường bắt buộc NAME: <tên đối thủ>.',
      raw: ''
    });
  }
  if (!draft.role.trim()) {
    issues.push({
      line: 1,
      severity: 'error',
      message: 'Thiếu trường bắt buộc ROLE: <vai vế / danh hiệu>.',
      raw: ''
    });
  }
  if (!hasEloLine) {
    issues.push({
      line: 1,
      severity: 'warning',
      message: 'Chưa khai báo ELO: sẽ dùng mặc định 1000.',
      raw: ''
    });
  }
  if (draft.relationshipLevels && draft.relationshipLevels.length > 0 && draft.relationshipLevels.length < 5) {
    issues.push({
      line: 1,
      severity: 'warning',
      message: `Mới có ${draft.relationshipLevels.length}/5 mốc thân mật trong [RELATIONSHIP_LEVELS].`,
      raw: ''
    });
  }

  const hasErrors = issues.some((it) => it.severity === 'error');
  return {
    draft,
    valid: !hasErrors,
    issues
  };
}

export function formatTxtValidationReport(
  issues: TxtValidationIssue[],
  sourceName = 'waifu.txt'
): string {
  const header = [
    `BÁO CÁO KIỂM TRA FILE .TXT - CỜ VUA WAIFU`,
    `Tệp: ${sourceName}`,
    `Thời gian: ${new Date().toLocaleString('vi-VN')}`,
    `Tổng vấn đề: ${issues.length} (${issues.filter((i) => i.severity === 'error').length} lỗi, ${issues.filter((i) => i.severity === 'warning').length} cảnh báo)`,
    '------------------------------------------------------------'
  ];
  const rows = issues.map(
    (it) =>
      `[${it.severity === 'error' ? 'LỖI' : 'CẢNH BÁO'}] Dòng ${it.line}: ${it.message}${it.raw ? `\n  > ${it.raw}` : ''}`
  );
  return [...header, ...rows].join('\n');
}

export const FALLBACK_DIALOGUES: Record<DialogueCategory, string[]> = {
  START: ['Bắt đầu ván cờ thôi. Chúc may mắn!'],
  PLAYER_GOOD_MOVE: ['Nước đi khá hay đấy!'],
  PLAYER_BLUNDER: ['Ồ, chỗ đó hơi sơ hở rồi nhé!'],
  CHECK: ['Chiếu tướng!'],
  CAPTURE: ['Mình xin quân này nhé!'],
  WIN: ['Cảm ơn vì ván cờ! Lần sau tái đấu nha.'],
  LOSE: ['Chúc mừng bạn, một chiến thắng xứng đáng!'],
  DRAW: ['Ván cờ hòa rất kịch tính!']
};

export function pickDialogueLine(
  waifu: WaifuCharacter,
  category: DialogueCategory,
  lastLine?: string
): string {
  const pool =
    waifu.dialogues[category]?.length > 0
      ? waifu.dialogues[category]
      : FALLBACK_DIALOGUES[category];

  if (pool.length === 1) return pool[0];
  const filtered = lastLine ? pool.filter((line) => line !== lastLine) : pool;
  const source = filtered.length > 0 ? filtered : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export function getEmotionForCategory(
  category: DialogueCategory | 'THINKING' | 'EVENT' | 'CHAT'
): { emotion: EmotionType; label: string } {
  switch (category) {
    case 'THINKING':
      return { emotion: 'thinking', label: 'Đang tính toán' };
    case 'EVENT':
      return { emotion: 'surprised', label: 'Sự kiện' };
    case 'CHAT':
      return { emotion: 'happy', label: 'Trò chuyện' };
    case 'START':
      return { emotion: 'neutral', label: 'Tự tin' };
    case 'PLAYER_GOOD_MOVE':
      return { emotion: 'surprised', label: 'Ấn tượng' };
    case 'PLAYER_BLUNDER':
      return { emotion: 'teasing', label: 'Cà khịa' };
    case 'CHECK':
      return { emotion: 'tense', label: 'Áp sát' };
    case 'CAPTURE':
      return { emotion: 'happy', label: 'Đắc ý' };
    case 'WIN':
      return { emotion: 'victory', label: 'Chiến thắng' };
    case 'LOSE':
      return { emotion: 'defeat', label: 'Bối rối' };
    case 'DRAW':
      return { emotion: 'neutral', label: 'Bất phân' };
  }
}

export function getEmotionGlowStyle(emotion: EmotionType): {
  ring: string;
  glow: string;
  badgeText: string;
  dot: string;
} {
  switch (emotion) {
    case 'happy':
      return {
        ring: 'rgba(52, 211, 153, 0.72)',
        glow: '0 0 28px rgba(52, 211, 153, 0.28)',
        badgeText: 'text-emerald-300',
        dot: 'bg-emerald-400'
      };
    case 'teasing':
      return {
        ring: 'rgba(245, 158, 11, 0.75)',
        glow: '0 0 28px rgba(245, 158, 11, 0.28)',
        badgeText: 'text-amber-300',
        dot: 'bg-amber-400'
      };
    case 'surprised':
      return {
        ring: 'rgba(96, 165, 250, 0.75)',
        glow: '0 0 28px rgba(96, 165, 250, 0.28)',
        badgeText: 'text-sky-300',
        dot: 'bg-sky-400'
      };
    case 'tense':
      return {
        ring: 'rgba(244, 63, 94, 0.8)',
        glow: '0 0 32px rgba(244, 63, 94, 0.34)',
        badgeText: 'text-rose-300',
        dot: 'bg-rose-400'
      };
    case 'thinking':
      return {
        ring: 'rgba(124, 106, 246, 0.85)',
        glow: '0 0 34px rgba(124, 106, 246, 0.38)',
        badgeText: 'text-violet-300',
        dot: 'bg-violet-400'
      };
    case 'victory':
      return {
        ring: 'rgba(234, 179, 8, 0.85)',
        glow: '0 0 36px rgba(234, 179, 8, 0.38)',
        badgeText: 'text-yellow-300',
        dot: 'bg-yellow-400'
      };
    case 'defeat':
      return {
        ring: 'rgba(167, 139, 250, 0.65)',
        glow: '0 0 24px rgba(167, 139, 250, 0.24)',
        badgeText: 'text-purple-300',
        dot: 'bg-purple-400'
      };
    case 'neutral':
    default:
      return {
        ring: 'rgba(124, 106, 246, 0.58)',
        glow: '0 0 24px rgba(124, 106, 246, 0.22)',
        badgeText: 'text-indigo-200',
        dot: 'bg-indigo-400'
      };
  }
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'WF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
