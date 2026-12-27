export type PieceColor = 'w' | 'b';

export type PieceSymbol = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export type PieceCode =
  | 'wK' | 'wQ' | 'wR' | 'wB' | 'wN' | 'wP'
  | 'bK' | 'bQ' | 'bR' | 'bB' | 'bN' | 'bP';

export type SidePreference = 'w' | 'b' | 'random';

export type ConquestDifficulty = 'easy' | 'standard' | 'pressure' | 'deadly';

export interface DifficultyConfig {
  id: ConquestDifficulty;
  label: string;
  shortDesc: string;
  affectionMult: number;
  eloDelta: number;
  blunderMult: number;
  eventChanceBonus: number;
}

export type DialogueCategory =
  | 'START'
  | 'PLAYER_GOOD_MOVE'
  | 'PLAYER_BLUNDER'
  | 'CHECK'
  | 'CAPTURE'
  | 'WIN'
  | 'LOSE'
  | 'DRAW';

export type ChatIntent =
  | 'taunt'
  | 'plead'
  | 'compliment'
  | 'action'
  | 'casual';

export type BotMoodType =
  | 'calm'
  | 'hurt'
  | 'flustered'
  | 'hyped'
  | 'annoyed';

export interface BotMoodState {
  type: BotMoodType;
  label: string;
  turnsLeft: number; // 0 = baseline calm
  eloDelta: number;
  blunderBonus: number; // extra random mistake chance (0..0.45)
  attackBias: number; // preference for checks/captures
  eventChanceBonus: number;
}

export type EmotionType =
  | 'neutral'
  | 'happy'
  | 'teasing'
  | 'surprised'
  | 'tense'
  | 'thinking'
  | 'victory'
  | 'defeat';

export interface WaifuDialogues {
  START: string[];
  PLAYER_GOOD_MOVE: string[];
  PLAYER_BLUNDER: string[];
  CHECK: string[];
  CAPTURE: string[];
  WIN: string[];
  LOSE: string[];
  DRAW: string[];
}

export interface ChatDialogues {
  CHAT_TAUNT: string[];
  CHAT_PLEAD: string[];
  CHAT_COMPLIMENT: string[];
  CHAT_ACTION: string[];
  CHAT_CASUAL: string[];
}

export interface RelationshipMilestone {
  level: number; // 1..5
  name: string;
  threshold: number;
  description: string;
  greeting: string;
  attitude: string;
  cgImage?: string; // URL, Data URL, or idb:<key>
}

export type MidGameEffectType =
  | 'focus_drop'
  | 'focus_boost'
  | 'aggressive'
  | 'tea_break'
  | 'blunder_spike'
  | 'calm_reset';

export interface MidGameEventDef {
  id: string;
  title: string;
  description: string;
  dialogue: string;
  effectType: MidGameEffectType;
  eloDelta: number;
  durationTurns: number;
  affectionDelta?: number;
  moodOverride?: BotMoodType;
  attackBias?: number;
  blunderBonus?: number;
}

export interface ActiveMidGameEvent {
  event: MidGameEventDef;
  turnsLeft: number;
  triggeredAtMove: number;
}

export interface EndGameEventDef {
  title: string;
  dialogue: string;
  cgImage?: string; // URL, Data URL, or idb:<key>
}

export interface EndGameEventsMap {
  WIN?: EndGameEventDef;
  LOSE?: EndGameEventDef;
  DRAW?: EndGameEventDef;
}

export type SpeechTone =
  | 'taunt'
  | 'compliment'
  | 'plead'
  | 'soothe'
  | 'tease'
  | 'probe'
  | 'invite'
  | 'mindgame';

export type ActionTone =
  | 'taunt'
  | 'intimate'
  | 'tense'
  | 'board'
  | 'breath';

export interface InteractionMenuItem {
  id: string;
  kind: 'speech' | 'action';
  tone: SpeechTone | ActionTone;
  label: string;
  text: string;
  unlockLevel: 1 | 2 | 3 | 4 | 5;
  fracturedOnly?: boolean;
  moodEffect?: BotMoodType;
  moodTurns?: number;
  affectionDelta: number;
  bluffChanceMod?: number; // -0.25 .. +0.35
  eventTriggerBoost?: number; // 0 .. +0.35
  replyHint?: string;
}

export interface WaifuSkinConfig {
  id: string;
  name: string;
  isDefault?: boolean;
  artworkImage?: string; // 9:16 portrait artwork (URL, Data URL, or idb:<key>)
  artworkPosX?: number; // 0..100 (%)
  artworkPosY?: number; // 0..100 (%)
  artworkScale?: number; // 1..2
  avatarImage?: string; // optional 1:1 avatar override
  accentColor?: string;
  frameBorderColor?: string;
  recommendedPageBgPreset?: string;
  recommendedBoardPreset?: string;
  recommendedPiecePreset?: PiecePresetId;
  cgImages?: {
    WIN?: string;
    LOSE?: string;
    DRAW?: string;
  };
  dialogueToneLabel?: string;
  unlockLevel?: number; // 1..5
  missingMediaRefs?: string[];
}

export interface WaifuCharacter {
  id: string;
  name: string;
  elo: number;
  role: string;
  personality: string;
  description: string;
  avatar: string; // 1:1 avatar (URL, Data URL, or idb:<key>)
  isDefault?: boolean;
  dialogues: WaifuDialogues;
  accentColor?: string;
  // Extended v2 fields (optional for backward compatibility)
  eventChance?: number; // 0..1
  eventCooldown?: number; // moves
  cgImages?: {
    WIN?: string;
    LOSE?: string;
    DRAW?: string;
  };
  relationshipLevels?: RelationshipMilestone[];
  midGameEvents?: MidGameEventDef[];
  endEvents?: EndGameEventsMap;
  chatDialogues?: Partial<ChatDialogues>;
  borderStyle?: string; // Optional suggested border preset/style from .txt (BORDER_STYLE)
  pageBgPreset?: string; // Optional suggested page background preset from .txt (PAGE_BG / WALLPAPER_PRESET)
  // Turn 6 optional narrative blocks (backward compatible)
  bluffLines?: string[];
  fracturedLines?: string[];
  rematchLines?: string[];
  // Character detail artwork (9:16, separate from 1:1 avatar) & per-character skins/menus
  artworkImage?: string;
  artworkPosX?: number;
  artworkPosY?: number;
  artworkScale?: number;
  skins?: WaifuSkinConfig[];
  activeSkinId?: string;
  speechMenu?: InteractionMenuItem[];
  actionMenu?: InteractionMenuItem[];
}

export type BluffZone = 'kingside' | 'queenside' | 'center' | 'trap';

export interface BluffMoveInfo {
  announcedZone: BluffZone;
  announcedLabel: string;
  line: string;
  actualMoveSan: string;
  truthful: boolean; // false = genuine bluff, true = matched actual move intent
}

export type FracturedStateType = 'sulking' | 'tense' | 'distant';

export interface FracturedState {
  type: FracturedStateType;
  label: string;
  reason: string;
  reliefGoal: string;
  triggeredAt: number;
  healProgress: number; // positive soothing chats completed (heals at 2)
}

export type RematchMode = 'revenge' | 'swap' | 'yield';
export type LastMatchOutcome = 'win' | 'loss' | 'draw';

export interface WaifuEventLogEntry {
  id: string;
  timestamp: number;
  kind: 'mid_game' | 'end_game' | 'milestone' | 'mood' | 'bluff' | 'fractured' | 'rematch';
  title: string;
  detail: string;
  waifuId: string;
}

export interface WaifuProgress {
  affection: number;
  unlockedLevels: number[]; // e.g. [1, 2]
  unlockedEvents: string[]; // event keys like "end:WIN", "milestone:2", "mid:tea_break"
  eventLog: WaifuEventLogEntry[];
  lockedRouteLevel?: number | null; // Lock Route / freeze relationship milestone progression
  fracturedState?: FracturedState | null;
  tauntStreak?: number;
  blunderStreak?: number;
  seenUnlockedMenuIds?: string[]; // tracks newly unlocked speech/action choices already viewed
}

export interface ChatMessage {
  id: string;
  sender: 'player' | 'bot' | 'event';
  text: string;
  intent?: ChatIntent;
  isAction?: boolean;
  moodLabel?: string;
  timestamp: number;
}

export interface DialogueDisplay {
  text: string;
  emotion: EmotionType;
  label: string;
  category: DialogueCategory | 'THINKING' | 'EVENT' | 'CHAT';
  nonce: number;
}

export interface MoveRecord {
  moveNumber: number;
  white?: string;
  black?: string;
  whiteGrade?: MoveGrade;
  blackGrade?: MoveGrade;
  whitePly?: number;
  blackPly?: number;
}

export type MoveGrade =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

export interface MoveAnalysis {
  san: string;
  mover: PieceColor;
  grade: MoveGrade;
  labelVi: string;
  deltaCp: number;
  evalAfterWhiteCp: number;
  bestMoveBefore?: BestMoveHint | null;
  isSacrifice?: boolean;
  searchDepth?: number;
}

export interface MoveReviewEntry {
  ply: number; // 0-indexed ply
  moveNumber: number;
  mover: PieceColor;
  san: string;
  from: string;
  to: string;
  fenBefore: string;
  fenAfter: string;
  grade: MoveGrade;
  labelVi: string;
  deltaCp: number;
  evalBeforeWhiteCp: number;
  evalAfterWhiteCp: number;
  bestMoveBefore?: BestMoveHint | null;
  isSacrifice?: boolean;
  engineSource?: EngineSource;
  bluffInfo?: BluffMoveInfo;
}

export type EngineSource = 'stockfish' | 'fallback';

export interface EngineStatusInfo {
  source: EngineSource;
  ready: boolean;
  label: string;
  detail: string;
}

export interface BestMoveHint {
  from: string;
  to: string;
  san: string;
}

export interface AvatarBorderConfig {
  presetId: string;
  color: string;
  width: number;
  style: 'solid' | 'dashed' | 'double';
  radius: number;
  glowColor: string;
  glowSize: number;
  frameImage: string; // Data URL or idb:<key> or empty
  frameScale: number; // 0.8 .. 1.8
  frameOffsetX: number; // -40 .. 40
  frameOffsetY: number; // -40 .. 40
}

export interface SavedBorderPreset {
  id: string;
  name: string;
  config: AvatarBorderConfig;
  createdAt: number;
}

export interface SavedSkinPreset {
  id: string;
  name: string;
  skin: BoardSkinConfig;
  createdAt: number;
}

export type AiPaceMode = 'slow' | 'normal' | 'fast';

export type SquareTexture = 'flat' | 'wood' | 'marble' | 'dots' | 'gloss';

export type CoordMode = 'inside' | 'outside' | 'hidden';

export interface SquarePresetItem {
  id: string;
  name: string;
  lightSquare: string;
  darkSquare: string;
  lastMoveLightColor?: string;
  lastMoveDarkColor?: string;
  selectedSquareColor?: string;
  checkSquareColor?: string;
  legalHintColor?: string;
  coordColor?: string;
  squareOpacity?: number;
  squareRadius?: number;
  squareGap?: number;
  squareTexture?: SquareTexture;
  coordMode?: CoordMode;
}

export interface SavedSquarePreset {
  id: string;
  name: string;
  config: Partial<BoardSkinConfig>;
  createdAt: number;
}

export type PiecePresetId =
  | 'classic'
  | 'neo'
  | 'gothic'
  | 'minimal'
  | 'brass_ivory'
  | 'glass';

export interface PiecePresetMeta {
  id: PiecePresetId;
  name: string;
  shortDesc: string;
  swatchLight: string;
  swatchDark: string;
}

export interface SavedPiecePreset {
  id: string;
  name: string;
  piecePreset: PiecePresetId;
  customPieces: Partial<Record<PieceCode, string>>; // Data URL or idb:<key>
  createdAt: number;
}

export interface PageBgPresetItem {
  id: string;
  name: string;
  color: string;
  gradient: string;
  overlayTone: 'dark' | 'light';
  overlayOpacity: number;
}

export interface PageBgConfig {
  presetId: string;
  color: string;
  gradient: string;
  image: string; // URL, Data URL, or idb:<key>
  opacity: number; // 0 .. 1
  blur: number; // 0 .. 24 px
  overlayOpacity: number; // 0 .. 0.85
  overlayTone: 'dark' | 'light';
  autoByWaifu: boolean;
  lockedManual: boolean;
}

export interface BoardSkinConfig {
  // Layer 1: Chessboard squares & square tints
  lightSquare: string;
  darkSquare: string;
  lastMoveLightColor?: string;
  lastMoveDarkColor?: string;
  selectedSquareColor?: string;
  checkSquareColor?: string;
  legalHintColor?: string;
  coordColor?: string; // empty string => auto-contrast
  squareOpacity?: number; // 0 .. 1
  squareRadius?: number; // 0 .. 10 px
  squareGap?: number; // 0 .. 4 px
  squareTexture?: SquareTexture;
  coordMode?: CoordMode;
  lightSquareImage?: string; // Data URL or idb:<key> or empty (GIF-safe)
  darkSquareImage?: string; // Data URL or idb:<key> or empty (GIF-safe)
  squareImageTint?: number; // 0 .. 1 tint overlay over square image
  // Layer 2: Board background & board outer border
  boardImage: string; // Data URL or idb:<key> or empty
  boardImageOpacity: number; // 0.25 .. 1
  boardBorderColor?: string;
  boardBorderWidth?: number; // 0 .. 12
  boardBorderImage?: string; // Data URL or idb:<key> or empty
  boardRadius?: number; // 0 .. 28
  // Layer 3: Outer arena / panel frame background & border
  frameBgColor?: string;
  frameBgImage?: string; // Data URL or idb:<key> or empty
  frameBgOpacity?: number; // 0.1 .. 1
  frameBorderColor?: string;
  frameBorderWidth?: number; // 0 .. 6
  // Layer 4: Chess pieces (6 built-in vector presets + hybrid PNG/JPG/WEBP/SVG/GIF overrides)
  piecePreset?: PiecePresetId;
  customPieces: Partial<Record<PieceCode, string>>; // Data URL or idb:<key>
}

export type GameStatus =
  | 'playing'
  | 'checkmate'
  | 'stalemate'
  | 'draw'
  | 'resigned';

export interface GameResult {
  status: GameStatus;
  winner: PieceColor | null;
  reason: string;
  moveCount: number;
  playerCaptures: number;
  aiCaptures: number;
  affectionDelta?: number;
  difficultyLabel?: string;
  unlockedMilestones?: RelationshipMilestone[];
  endEventTitle?: string;
  endEventDialogue?: string;
  endEventCg?: string;
  isNewEndEvent?: boolean;
  bluffSummary?: { total: number; genuineBluffs: number; truthful: number };
  fracturedBlockedAffection?: boolean;
  fracturedHealed?: boolean;
  fracturedTriggeredLabel?: string;
  playerBlunderCount?: number;
  activeClassBadge?: string;
  classBonusNote?: string;
}

export interface MatchStats {
  wins: number;
  losses: number;
  draws: number;
}

export interface PendingPromotion {
  from: string;
  to: string;
  color: PieceColor;
}

export interface AIModifiers {
  eloDelta: number;
  blunderBonus: number;
  attackBias: number;
  blunderMult: number;
}

export interface GameUndoSnapshot {
  fen: string;
  historySan: string[];
  moveRecords: MoveRecord[];
  lastMove: { from: string; to: string } | null;
  lastAnalysis: MoveAnalysis | null;
  evalWhiteCp: number;
  moodState: BotMoodState;
  activeEvent: ActiveMidGameEvent | null;
  eventCooldownLeft: number;
}

export type AchievementCategory =
  | 'tactics'
  | 'elo'
  | 'mindgame'
  | 'relationship'
  | 'events'
  | 'discipline';

export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface AchievementDefinition {
  id: string;
  category: AchievementCategory;
  name: string;
  condition: string;
  rarity: AchievementRarity;
  target?: number;
}

export interface AchievementStats {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winStreak: number;
  bestWinStreak: number;
  winsAsWhite: number;
  winsAsBlack: number;
  fastestWinMoves: number; // 0 = none
  longestWinMoves: number;
  totalMovesPlayed: number;
  totalCaptures: number;
  totalChecks: number;
  castlings: number;
  enPassants: number;
  promotions: number;
  underpromotions: number;
  brilliantMoves: number;
  greatMoves: number;
  bestMoves: number;
  bookMoves: number;
  zeroBlunderWins: number;
  comebackWins: number;
  stalemates: number;
  resignations: number;
  maxEloBeaten: number;
  maxEloDrawn: number;
  winsVs1500: number;
  winsVs1800: number;
  winsVs2000: number;
  winsVs2200: number;
  winsVs2400: number;
  winsVs2600: number;
  winsVs2800: number;
  winsVs3000: number;
  winsHardDifficulty: number;
  winsDeadlyDifficulty: number;
  winsVsMoodBoosted: number;
  chatMessages: number;
  tauntsSent: number;
  pleadsSent: number;
  complimentsSent: number;
  actionsSent: number;
  moodChangesTriggered: number;
  bluffsEncountered: number;
  genuineBluffsSeen: number;
  truthfulBluffsSeen: number;
  winsAfterBluff: number;
  fracturedTriggered: number;
  fracturedHealed: number;
  maxAffectionReached: number;
  maxLevelReached: number;
  unlockedMilestonesTotal: number;
  lockedRouteUsed: number;
  affectionResets: number;
  uniqueOpponentsBeatenIds: string[];
  midGameEventsTriggered: number;
  endEventsUnlocked: number;
  rematchesPlayed: number;
  revengeWins: number;
  swapRematches: number;
  yieldRematches: number;
  reviewsOpened: number;
  customWaifusCreated: number;
  txtImported: number;
  bordersCustomized: number;
  skinsChanged: number;
  piecePresetsUsed: number;
  wallpapersUploaded: number;
  backupsExported: number;
  noUndoWins: number;
  noHintWins: number;
  noAnalysisWins: number;
  profileEdited: number;
}

export interface AchievementProgressState {
  unlocked: Record<string, string>; // id -> ISO timestamp
  stats: AchievementStats;
}

export type PlayerClassId =
  | 'tactician'
  | 'empath'
  | 'mindgamer'
  | 'charmer'
  | 'stoic';

export interface PlayerClassDef {
  id: PlayerClassId;
  name: string;
  englishName: string;
  shortDesc: string;
  passiveLine: string;
  badgeLabel: string;
}

export interface PlayerProfile {
  name: string;
  age: string;
  title: string;
  bio: string;
  avatar: string; // URL, Data URL, or idb:<key>
  borderPresetId: string;
  borderConfig?: AvatarBorderConfig;
  playerClass?: PlayerClassId;
}

export interface WaifuChessBackupV1 {
  version: 1 | 2;
  exportedAt: string;
  activeWaifuId: string;
  waifus: WaifuCharacter[];
  stats: Record<string, MatchStats>;
  sessionStats?: Record<string, MatchStats>;
  progress: Record<string, WaifuProgress>;
  skin: BoardSkinConfig;
  borderConfig?: AvatarBorderConfig;
  borderByWaifu?: Record<string, AvatarBorderConfig>;
  borderPresets?: SavedBorderPreset[];
  skinPresets?: SavedSkinPreset[];
  squarePresets?: SavedSquarePreset[];
  piecePresets?: SavedPiecePreset[];
  pageBg?: PageBgConfig;
  playerProfile?: PlayerProfile;
  achievements?: AchievementProgressState;
  settings: {
    muted: boolean;
    analysisEnabled: boolean;
    hintEnabled: boolean;
    difficulty: ConquestDifficulty;
    analysisDepth?: number;
    aiPaceMode?: AiPaceMode;
  };
  media: Record<string, string>; // key -> Data URL (includes GIFs, CGs, avatars, borders, skins, custom pieces)
}
