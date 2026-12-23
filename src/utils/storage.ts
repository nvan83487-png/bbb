import { DEFAULT_PAGE_BG, DEFAULT_SKIN, DEFAULT_WAIFUS } from '../data/defaultWaifus';
import type {
  AchievementProgressState,
  AiPaceMode,
  AvatarBorderConfig,
  BoardSkinConfig,
  ConquestDifficulty,
  MatchStats,
  PageBgConfig,
  PiecePresetId,
  PlayerProfile,
  SavedBorderPreset,
  SavedPiecePreset,
  SavedSkinPreset,
  SavedSquarePreset,
  WaifuCharacter,
  WaifuChessBackupV1,
  WaifuProgress
} from '../types/chess';
import {
  exportAllMedia,
  getLibraryRecord,
  importAllMedia,
  isIdbRef,
  putLibraryRecord,
  putMediaData
} from './mediaStore';
import { clampBorderConfig } from './borderPresets';
import {
  createDefaultAchievementState,
  DEFAULT_PLAYER_PROFILE,
  normalizeAchievementState,
  normalizePlayerProfile
} from './achievements';

const STORAGE_KEYS = {
  waifus: 'waifu_chess_roster_v1',
  activeId: 'waifu_chess_active_id_v1',
  muted: 'waifu_chess_muted_v1',
  stats: 'waifu_chess_stats_v1',
  sessionStats: 'waifu_chess_session_stats_v1',
  skin: 'waifu_chess_skin_v1',
  analysisEnabled: 'waifu_chess_analysis_v1',
  analysisDepth: 'waifu_chess_analysis_depth_v1',
  hintEnabled: 'waifu_chess_hint_v1',
  difficulty: 'waifu_chess_difficulty_v1',
  aiPaceMode: 'waifu_chess_ai_pace_v1',
  progress: 'waifu_chess_progress_v1',
  borderByWaifu: 'waifu_chess_border_by_waifu_v1',
  pageBg: 'waifu_chess_page_bg_v1',
  playerProfile: 'waifu_chess_player_profile_v1',
  achievements: 'waifu_chess_achievements_v1'
};

const IDB_LIBRARY_KEYS = {
  borderByWaifu: 'lib:borderByWaifu',
  borderPresets: 'lib:borderPresets',
  skinPresets: 'lib:skinPresets',
  squarePresets: 'lib:squarePresets',
  piecePresets: 'lib:piecePresets',
  playerProfile: 'lib:playerProfile',
  achievements: 'lib:achievements'
};

export function createEmptyProgress(): WaifuProgress {
  return {
    affection: 0,
    unlockedLevels: [1],
    unlockedEvents: [],
    eventLog: []
  };
}

/**
 * Loads roster while preserving custom characters, avatars, and CGs.
 * Silently upgrades built-in defaults if an older snapshot lacks expanded dialogues or v2 fields.
 */
export function loadWaifus(): WaifuCharacter[] {
  if (typeof window === 'undefined') return DEFAULT_WAIFUS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.waifus);
    if (!raw) return DEFAULT_WAIFUS;
    const parsed = JSON.parse(raw) as WaifuCharacter[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_WAIFUS;

    const defaultsById = new Map(DEFAULT_WAIFUS.map((d) => [d.id, d]));
    return parsed.map((w) => {
      const def = defaultsById.get(w.id);
      if (!def) return w;
      const startCount = w.dialogues?.START?.length ?? 0;
      const needsDialogueUpgrade = startCount < 10;
      const needsV2Upgrade =
        !w.relationshipLevels || !w.midGameEvents || !w.chatDialogues;
      if (!needsDialogueUpgrade && !needsV2Upgrade) return w;
      return {
        ...w,
        dialogues: needsDialogueUpgrade ? def.dialogues : w.dialogues,
        eventChance: w.eventChance ?? def.eventChance,
        eventCooldown: w.eventCooldown ?? def.eventCooldown,
        relationshipLevels: w.relationshipLevels?.length
          ? w.relationshipLevels
          : def.relationshipLevels,
        midGameEvents: w.midGameEvents?.length
          ? w.midGameEvents
          : def.midGameEvents,
        endEvents: w.endEvents ?? def.endEvents,
        chatDialogues: w.chatDialogues ?? def.chatDialogues,
        cgImages: w.cgImages ?? def.cgImages
      };
    });
  } catch {
    return DEFAULT_WAIFUS;
  }
}

export function saveWaifus(waifus: WaifuCharacter[]): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') return { ok: true };
  try {
    window.localStorage.setItem(STORAGE_KEYS.waifus, JSON.stringify(waifus));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Dung lượng localStorage đã đầy. Hãy tải lại ảnh qua IndexedDB hoặc xuất bản sao lưu JSON.'
    };
  }
}

/**
 * Migrates any inline Base64 data URLs inside existing saved roster/skin
 * into IndexedDB to free up localStorage quota and keep GIFs safe.
 */
export async function migrateInlineMediaToIndexedDb(
  waifus: WaifuCharacter[],
  skin: BoardSkinConfig
): Promise<{ waifus: WaifuCharacter[]; skin: BoardSkinConfig; migratedCount: number }> {
  let migratedCount = 0;

  const nextWaifus: WaifuCharacter[] = [];
  for (const w of waifus) {
    let avatar = w.avatar;
    if (avatar && avatar.startsWith('data:') && avatar.length > 4000) {
      avatar = await putMediaData(`avatar:${w.id}`, avatar);
      if (isIdbRef(avatar)) migratedCount += 1;
    }

    let cgImages = w.cgImages ? { ...w.cgImages } : undefined;
    if (cgImages) {
      for (const outcome of ['WIN', 'LOSE', 'DRAW'] as const) {
        const val = cgImages[outcome];
        if (val && val.startsWith('data:') && val.length > 4000) {
          cgImages[outcome] = await putMediaData(`cg:${w.id}:${outcome}`, val);
          if (isIdbRef(cgImages[outcome])) migratedCount += 1;
        }
      }
    }

    let relationshipLevels = w.relationshipLevels;
    if (relationshipLevels) {
      const updatedLevels = [];
      for (const lv of relationshipLevels) {
        let cg = lv.cgImage;
        if (cg && cg.startsWith('data:') && cg.length > 4000) {
          cg = await putMediaData(`milestone:${w.id}:${lv.level}`, cg);
          if (isIdbRef(cg)) migratedCount += 1;
        }
        updatedLevels.push({ ...lv, cgImage: cg });
      }
      relationshipLevels = updatedLevels;
    }

    nextWaifus.push({
      ...w,
      avatar,
      cgImages,
      relationshipLevels
    });
  }

  let boardImage = skin.boardImage;
  if (boardImage && boardImage.startsWith('data:') && boardImage.length > 4000) {
    boardImage = await putMediaData('skin:boardImage', boardImage);
    if (isIdbRef(boardImage)) migratedCount += 1;
  }

  let boardBorderImage = skin.boardBorderImage;
  if (boardBorderImage && boardBorderImage.startsWith('data:') && boardBorderImage.length > 4000) {
    boardBorderImage = await putMediaData('skin:boardBorderImage', boardBorderImage);
    if (isIdbRef(boardBorderImage)) migratedCount += 1;
  }

  let frameBgImage = skin.frameBgImage;
  if (frameBgImage && frameBgImage.startsWith('data:') && frameBgImage.length > 4000) {
    frameBgImage = await putMediaData('skin:frameBgImage', frameBgImage);
    if (isIdbRef(frameBgImage)) migratedCount += 1;
  }

  let lightSquareImage = skin.lightSquareImage;
  if (lightSquareImage && lightSquareImage.startsWith('data:') && lightSquareImage.length > 4000) {
    lightSquareImage = await putMediaData('skin:lightSquareImage', lightSquareImage);
    if (isIdbRef(lightSquareImage)) migratedCount += 1;
  }

  let darkSquareImage = skin.darkSquareImage;
  if (darkSquareImage && darkSquareImage.startsWith('data:') && darkSquareImage.length > 4000) {
    darkSquareImage = await putMediaData('skin:darkSquareImage', darkSquareImage);
    if (isIdbRef(darkSquareImage)) migratedCount += 1;
  }

  const customPieces = { ...skin.customPieces };
  for (const [code, val] of Object.entries(customPieces)) {
    if (val && val.startsWith('data:') && val.length > 4000) {
      const ref = await putMediaData(`skin:piece:${code}`, val);
      customPieces[code as keyof typeof customPieces] = ref;
      if (isIdbRef(ref)) migratedCount += 1;
    }
  }

  const nextSkin: BoardSkinConfig = {
    ...skin,
    boardImage,
    boardBorderImage,
    frameBgImage,
    lightSquareImage,
    darkSquareImage,
    customPieces
  };

  if (migratedCount > 0) {
    saveWaifus(nextWaifus);
    saveSkin(nextSkin);
  }

  return { waifus: nextWaifus, skin: nextSkin, migratedCount };
}

export function loadActiveWaifuId(waifus: WaifuCharacter[]): string {
  if (typeof window === 'undefined') return waifus[0]?.id ?? DEFAULT_WAIFUS[0].id;
  try {
    const id = window.localStorage.getItem(STORAGE_KEYS.activeId);
    if (id && waifus.some((w) => w.id === id)) return id;
    return waifus[0]?.id ?? DEFAULT_WAIFUS[0].id;
  } catch {
    return waifus[0]?.id ?? DEFAULT_WAIFUS[0].id;
  }
}

export function saveActiveWaifuId(id: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.activeId, id);
  } catch {
    // ignore
  }
}

export function loadMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEYS.muted) === 'true';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.muted, String(muted));
  } catch {
    // ignore
  }
}

export function loadAnalysisEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.analysisEnabled);
    if (val === null) return true;
    return val === 'true';
  } catch {
    return true;
  }
}

export function saveAnalysisEnabled(enabled: boolean) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.analysisEnabled, String(enabled));
  } catch {
    // ignore
  }
}

export function loadAnalysisDepth(): number {
  if (typeof window === 'undefined') return 2;
  try {
    const raw = Number.parseInt(window.localStorage.getItem(STORAGE_KEYS.analysisDepth) ?? '2', 10);
    if (!Number.isFinite(raw)) return 2;
    return Math.max(1, Math.min(3, raw));
  } catch {
    return 2;
  }
}

export function saveAnalysisDepth(depth: number) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.analysisDepth,
      String(Math.max(1, Math.min(3, Math.round(depth))))
    );
  } catch {
    // ignore
  }
}

export function loadHintEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.hintEnabled);
    if (val === null) return true;
    return val === 'true';
  } catch {
    return true;
  }
}

export function saveHintEnabled(enabled: boolean) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.hintEnabled, String(enabled));
  } catch {
    // ignore
  }
}

export function loadDifficulty(): ConquestDifficulty {
  if (typeof window === 'undefined') return 'standard';
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.difficulty);
    if (val === 'easy' || val === 'standard' || val === 'pressure' || val === 'deadly') {
      return val;
    }
    return 'standard';
  } catch {
    return 'standard';
  }
}

export function saveDifficulty(diff: ConquestDifficulty) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.difficulty, diff);
  } catch {
    // ignore
  }
}

export function loadAiPaceMode(): AiPaceMode {
  if (typeof window === 'undefined') return 'normal';
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.aiPaceMode);
    if (val === 'slow' || val === 'normal' || val === 'fast') return val;
    return 'normal';
  } catch {
    return 'normal';
  }
}

export function saveAiPaceMode(mode: AiPaceMode) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.aiPaceMode, mode);
  } catch {
    // ignore
  }
}

export function normalizePageBgConfig(raw?: Partial<PageBgConfig> | null): PageBgConfig {
  const p = raw ?? {};
  return {
    presetId: typeof p.presetId === 'string' && p.presetId ? p.presetId : DEFAULT_PAGE_BG.presetId,
    color: typeof p.color === 'string' && p.color ? p.color : DEFAULT_PAGE_BG.color,
    gradient: typeof p.gradient === 'string' ? p.gradient : DEFAULT_PAGE_BG.gradient,
    image: typeof p.image === 'string' ? p.image : '',
    opacity: typeof p.opacity === 'number' ? Math.max(0, Math.min(1, p.opacity)) : DEFAULT_PAGE_BG.opacity,
    blur: typeof p.blur === 'number' ? Math.max(0, Math.min(24, p.blur)) : DEFAULT_PAGE_BG.blur,
    overlayOpacity:
      typeof p.overlayOpacity === 'number'
        ? Math.max(0, Math.min(0.85, p.overlayOpacity))
        : DEFAULT_PAGE_BG.overlayOpacity,
    overlayTone: p.overlayTone === 'light' ? 'light' : 'dark',
    autoByWaifu: Boolean(p.autoByWaifu),
    lockedManual: Boolean(p.lockedManual)
  };
}

export function loadPageBg(): PageBgConfig {
  if (typeof window === 'undefined') return DEFAULT_PAGE_BG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.pageBg);
    if (!raw) return DEFAULT_PAGE_BG;
    return normalizePageBgConfig(JSON.parse(raw) as Partial<PageBgConfig>);
  } catch {
    return DEFAULT_PAGE_BG;
  }
}

export function savePageBg(cfg: PageBgConfig): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') return { ok: true };
  try {
    window.localStorage.setItem(STORAGE_KEYS.pageBg, JSON.stringify(cfg));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Cấu hình nền trang vượt hạn mức localStorage. Hãy tải lại ảnh qua IndexedDB.'
    };
  }
}

export function normalizeSkinConfig(raw?: Partial<BoardSkinConfig> | null): BoardSkinConfig {
  const parsed = raw ?? {};
  const validTexture =
    parsed.squareTexture === 'flat' ||
    parsed.squareTexture === 'wood' ||
    parsed.squareTexture === 'marble' ||
    parsed.squareTexture === 'dots' ||
    parsed.squareTexture === 'gloss'
      ? parsed.squareTexture
      : DEFAULT_SKIN.squareTexture;
  const validCoordMode =
    parsed.coordMode === 'inside' ||
    parsed.coordMode === 'outside' ||
    parsed.coordMode === 'hidden'
      ? parsed.coordMode
      : DEFAULT_SKIN.coordMode;
  const validPiecePreset: PiecePresetId =
    parsed.piecePreset === 'classic' ||
    parsed.piecePreset === 'neo' ||
    parsed.piecePreset === 'gothic' ||
    parsed.piecePreset === 'minimal' ||
    parsed.piecePreset === 'brass_ivory' ||
    parsed.piecePreset === 'glass'
      ? parsed.piecePreset
      : 'classic';

  return {
    lightSquare: parsed.lightSquare || DEFAULT_SKIN.lightSquare,
    darkSquare: parsed.darkSquare || DEFAULT_SKIN.darkSquare,
    lastMoveLightColor: parsed.lastMoveLightColor || DEFAULT_SKIN.lastMoveLightColor,
    lastMoveDarkColor: parsed.lastMoveDarkColor || DEFAULT_SKIN.lastMoveDarkColor,
    selectedSquareColor: parsed.selectedSquareColor || DEFAULT_SKIN.selectedSquareColor,
    checkSquareColor: parsed.checkSquareColor || DEFAULT_SKIN.checkSquareColor,
    legalHintColor: parsed.legalHintColor || DEFAULT_SKIN.legalHintColor,
    coordColor: typeof parsed.coordColor === 'string' ? parsed.coordColor : '',
    squareOpacity:
      typeof parsed.squareOpacity === 'number'
        ? Math.max(0, Math.min(1, parsed.squareOpacity))
        : DEFAULT_SKIN.squareOpacity,
    squareRadius:
      typeof parsed.squareRadius === 'number'
        ? Math.max(0, Math.min(10, parsed.squareRadius))
        : DEFAULT_SKIN.squareRadius,
    squareGap:
      typeof parsed.squareGap === 'number'
        ? Math.max(0, Math.min(4, parsed.squareGap))
        : DEFAULT_SKIN.squareGap,
    squareTexture: validTexture,
    coordMode: validCoordMode,
    lightSquareImage: typeof parsed.lightSquareImage === 'string' ? parsed.lightSquareImage : '',
    darkSquareImage: typeof parsed.darkSquareImage === 'string' ? parsed.darkSquareImage : '',
    squareImageTint:
      typeof parsed.squareImageTint === 'number'
        ? Math.max(0, Math.min(1, parsed.squareImageTint))
        : DEFAULT_SKIN.squareImageTint,
    boardImage: typeof parsed.boardImage === 'string' ? parsed.boardImage : '',
    boardImageOpacity:
      typeof parsed.boardImageOpacity === 'number'
        ? Math.max(0.25, Math.min(1, parsed.boardImageOpacity))
        : DEFAULT_SKIN.boardImageOpacity,
    boardBorderColor: parsed.boardBorderColor || DEFAULT_SKIN.boardBorderColor,
    boardBorderWidth:
      typeof parsed.boardBorderWidth === 'number'
        ? Math.max(0, Math.min(12, parsed.boardBorderWidth))
        : DEFAULT_SKIN.boardBorderWidth,
    boardBorderImage:
      typeof parsed.boardBorderImage === 'string' ? parsed.boardBorderImage : '',
    boardRadius:
      typeof parsed.boardRadius === 'number'
        ? Math.max(0, Math.min(28, parsed.boardRadius))
        : DEFAULT_SKIN.boardRadius,
    frameBgColor: parsed.frameBgColor || DEFAULT_SKIN.frameBgColor,
    frameBgImage: typeof parsed.frameBgImage === 'string' ? parsed.frameBgImage : '',
    frameBgOpacity:
      typeof parsed.frameBgOpacity === 'number'
        ? Math.max(0.1, Math.min(1, parsed.frameBgOpacity))
        : DEFAULT_SKIN.frameBgOpacity,
    frameBorderColor: parsed.frameBorderColor || DEFAULT_SKIN.frameBorderColor,
    frameBorderWidth:
      typeof parsed.frameBorderWidth === 'number'
        ? Math.max(0, Math.min(6, parsed.frameBorderWidth))
        : DEFAULT_SKIN.frameBorderWidth,
    piecePreset: validPiecePreset,
    customPieces:
      parsed.customPieces && typeof parsed.customPieces === 'object'
        ? parsed.customPieces
        : {}
  };
}

export function loadSkin(): BoardSkinConfig {
  if (typeof window === 'undefined') return DEFAULT_SKIN;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.skin);
    if (!raw) return DEFAULT_SKIN;
    return normalizeSkinConfig(JSON.parse(raw) as Partial<BoardSkinConfig>);
  } catch {
    return DEFAULT_SKIN;
  }
}

export function saveSkin(skin: BoardSkinConfig): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') return { ok: true };
  try {
    window.localStorage.setItem(STORAGE_KEYS.skin, JSON.stringify(skin));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Cấu hình skin vượt hạn mức localStorage. Hãy tải lại file ảnh/GIF qua nút tải để lưu vào IndexedDB.'
    };
  }
}

export function loadStats(): Record<string, MatchStats> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.stats);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, MatchStats>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveStats(stats: Record<string, MatchStats>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function loadSessionStats(): Record<string, MatchStats> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.sessionStats);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, MatchStats>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSessionStats(stats: Record<string, MatchStats>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.sessionStats, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function loadProgress(): Record<string, WaifuProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.progress);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, WaifuProgress>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveProgress(progress: Record<string, WaifuProgress>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export async function loadBorderByWaifu(): Promise<Record<string, AvatarBorderConfig>> {
  const fromIdb = await getLibraryRecord<Record<string, AvatarBorderConfig>>(
    IDB_LIBRARY_KEYS.borderByWaifu
  );
  if (fromIdb && typeof fromIdb === 'object') return fromIdb;
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.borderByWaifu);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, AvatarBorderConfig>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export async function saveBorderByWaifu(
  map: Record<string, AvatarBorderConfig>
): Promise<void> {
  await putLibraryRecord(IDB_LIBRARY_KEYS.borderByWaifu, map);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEYS.borderByWaifu, JSON.stringify(map));
    } catch {
      // safe fallback: IndexedDB holds the primary copy
    }
  }
}

export async function loadBorderPresets(): Promise<SavedBorderPreset[]> {
  const list = await getLibraryRecord<SavedBorderPreset[]>(IDB_LIBRARY_KEYS.borderPresets);
  return Array.isArray(list) ? list : [];
}

export async function saveBorderPresets(presets: SavedBorderPreset[]): Promise<void> {
  await putLibraryRecord(IDB_LIBRARY_KEYS.borderPresets, presets);
}

export async function loadSkinPresets(): Promise<SavedSkinPreset[]> {
  const list = await getLibraryRecord<SavedSkinPreset[]>(IDB_LIBRARY_KEYS.skinPresets);
  return Array.isArray(list) ? list : [];
}

export async function saveSkinPresets(presets: SavedSkinPreset[]): Promise<void> {
  await putLibraryRecord(IDB_LIBRARY_KEYS.skinPresets, presets);
}

export async function loadSquarePresets(): Promise<SavedSquarePreset[]> {
  const list = await getLibraryRecord<SavedSquarePreset[]>(IDB_LIBRARY_KEYS.squarePresets);
  return Array.isArray(list) ? list : [];
}

export async function saveSquarePresets(presets: SavedSquarePreset[]): Promise<void> {
  await putLibraryRecord(IDB_LIBRARY_KEYS.squarePresets, presets);
}

export async function loadPiecePresets(): Promise<SavedPiecePreset[]> {
  const list = await getLibraryRecord<SavedPiecePreset[]>(IDB_LIBRARY_KEYS.piecePresets);
  return Array.isArray(list) ? list : [];
}

export async function savePiecePresets(presets: SavedPiecePreset[]): Promise<void> {
  await putLibraryRecord(IDB_LIBRARY_KEYS.piecePresets, presets);
}

export async function loadPlayerProfile(): Promise<PlayerProfile> {
  const fromIdb = await getLibraryRecord<Partial<PlayerProfile>>(IDB_LIBRARY_KEYS.playerProfile);
  if (fromIdb && typeof fromIdb === 'object') {
    return normalizePlayerProfile(fromIdb);
  }
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.playerProfile);
      if (raw) return normalizePlayerProfile(JSON.parse(raw) as Partial<PlayerProfile>);
    } catch {
      // ignore
    }
  }
  return { ...DEFAULT_PLAYER_PROFILE };
}

export async function savePlayerProfile(profile: PlayerProfile): Promise<void> {
  const normalized = normalizePlayerProfile(profile);
  await putLibraryRecord(IDB_LIBRARY_KEYS.playerProfile, normalized);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEYS.playerProfile, JSON.stringify(normalized));
    } catch {
      // ignore
    }
  }
}

export async function loadAchievements(): Promise<AchievementProgressState> {
  const fromIdb = await getLibraryRecord<Partial<AchievementProgressState>>(IDB_LIBRARY_KEYS.achievements);
  if (fromIdb && typeof fromIdb === 'object') {
    return normalizeAchievementState(fromIdb);
  }
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.achievements);
      if (raw) return normalizeAchievementState(JSON.parse(raw) as Partial<AchievementProgressState>);
    } catch {
      // ignore
    }
  }
  return createDefaultAchievementState();
}

export async function saveAchievements(state: AchievementProgressState): Promise<void> {
  const normalized = normalizeAchievementState(state);
  await putLibraryRecord(IDB_LIBRARY_KEYS.achievements, normalized);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEYS.achievements, JSON.stringify(normalized));
    } catch {
      // ignore
    }
  }
}

export async function buildFullBackupJson(): Promise<string> {
  const waifus = loadWaifus();
  const activeWaifuId = loadActiveWaifuId(waifus);
  const stats = loadStats();
  const sessionStats = loadSessionStats();
  const progress = loadProgress();
  const skin = loadSkin();
  const pageBg = loadPageBg();
  const borderByWaifu = await loadBorderByWaifu();
  const borderPresets = await loadBorderPresets();
  const skinPresets = await loadSkinPresets();
  const squarePresets = await loadSquarePresets();
  const piecePresets = await loadPiecePresets();
  const playerProfile = await loadPlayerProfile();
  const achievements = await loadAchievements();
  const media = await exportAllMedia();

  const payload: WaifuChessBackupV1 = {
    version: 2,
    exportedAt: new Date().toISOString(),
    activeWaifuId,
    waifus,
    stats,
    sessionStats,
    progress,
    skin,
    pageBg,
    borderByWaifu,
    borderPresets,
    skinPresets,
    squarePresets,
    piecePresets,
    playerProfile,
    achievements,
    settings: {
      muted: loadMuted(),
      analysisEnabled: loadAnalysisEnabled(),
      hintEnabled: loadHintEnabled(),
      difficulty: loadDifficulty(),
      analysisDepth: loadAnalysisDepth(),
      aiPaceMode: loadAiPaceMode()
    },
    media
  };

  return JSON.stringify(payload, null, 2);
}

export async function restoreFullBackupJson(rawJson: string): Promise<{
  ok: boolean;
  error?: string;
  waifus?: WaifuCharacter[];
  activeWaifuId?: string;
  stats?: Record<string, MatchStats>;
  sessionStats?: Record<string, MatchStats>;
  progress?: Record<string, WaifuProgress>;
  skin?: BoardSkinConfig;
  borderByWaifu?: Record<string, AvatarBorderConfig>;
  borderPresets?: SavedBorderPreset[];
  skinPresets?: SavedSkinPreset[];
  squarePresets?: SavedSquarePreset[];
  piecePresets?: SavedPiecePreset[];
  pageBg?: PageBgConfig;
  playerProfile?: PlayerProfile;
  achievements?: AchievementProgressState;
  settings?: WaifuChessBackupV1['settings'];
  mediaCount?: number;
}> {
  try {
    const parsed = JSON.parse(rawJson) as Partial<WaifuChessBackupV1>;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.waifus) || parsed.waifus.length === 0) {
      return { ok: false, error: 'File JSON không đúng định dạng sao lưu Cờ Vua Waifu.' };
    }

    const mediaCount =
      parsed.media && typeof parsed.media === 'object'
        ? await importAllMedia(parsed.media)
        : 0;

    const waifus = parsed.waifus;
    const stats = parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {};
    const sessionStats =
      parsed.sessionStats && typeof parsed.sessionStats === 'object'
        ? parsed.sessionStats
        : {};
    const progress =
      parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {};
    const skin = normalizeSkinConfig(parsed.skin);
    const pageBg = normalizePageBgConfig(parsed.pageBg);
    const playerProfile = parsed.playerProfile
      ? normalizePlayerProfile(parsed.playerProfile)
      : undefined;
    const achievements = parsed.achievements
      ? normalizeAchievementState(parsed.achievements)
      : undefined;

    const rawBorders = parsed.borderByWaifu && typeof parsed.borderByWaifu === 'object'
      ? parsed.borderByWaifu
      : {};
    const borderByWaifu: Record<string, AvatarBorderConfig> = {};
    for (const [k, v] of Object.entries(rawBorders)) {
      borderByWaifu[k] = clampBorderConfig(v);
    }
    const borderPresets = Array.isArray(parsed.borderPresets) ? parsed.borderPresets : [];
    const skinPresets = Array.isArray(parsed.skinPresets) ? parsed.skinPresets : [];
    const squarePresets = Array.isArray(parsed.squarePresets) ? parsed.squarePresets : [];
    const piecePresets = Array.isArray(parsed.piecePresets) ? parsed.piecePresets : [];

    const activeWaifuId =
      parsed.activeWaifuId && waifus.some((w) => w.id === parsed.activeWaifuId)
        ? parsed.activeWaifuId
        : waifus[0].id;
    const aiPaceMode: AiPaceMode =
      parsed.settings?.aiPaceMode === 'slow' ||
      parsed.settings?.aiPaceMode === 'normal' ||
      parsed.settings?.aiPaceMode === 'fast'
        ? parsed.settings.aiPaceMode
        : 'normal';
    const settings: WaifuChessBackupV1['settings'] = {
      muted: Boolean(parsed.settings?.muted),
      analysisEnabled:
        typeof parsed.settings?.analysisEnabled === 'boolean'
          ? parsed.settings.analysisEnabled
          : true,
      hintEnabled:
        typeof parsed.settings?.hintEnabled === 'boolean'
          ? parsed.settings.hintEnabled
          : true,
      difficulty:
        parsed.settings?.difficulty === 'easy' ||
        parsed.settings?.difficulty === 'standard' ||
        parsed.settings?.difficulty === 'pressure' ||
        parsed.settings?.difficulty === 'deadly'
          ? parsed.settings.difficulty
          : 'standard',
      analysisDepth:
        typeof parsed.settings?.analysisDepth === 'number'
          ? Math.max(1, Math.min(3, Math.round(parsed.settings.analysisDepth)))
          : 2,
      aiPaceMode
    };

    saveWaifus(waifus);
    saveActiveWaifuId(activeWaifuId);
    saveStats(stats);
    saveSessionStats(sessionStats);
    saveProgress(progress);
    saveSkin(skin);
    savePageBg(pageBg);
    await saveBorderByWaifu(borderByWaifu);
    await saveBorderPresets(borderPresets);
    await saveSkinPresets(skinPresets);
    await saveSquarePresets(squarePresets);
    await savePiecePresets(piecePresets);
    if (playerProfile) await savePlayerProfile(playerProfile);
    if (achievements) await saveAchievements(achievements);
    saveMuted(settings.muted);
    saveAnalysisEnabled(settings.analysisEnabled);
    saveHintEnabled(settings.hintEnabled);
    saveDifficulty(settings.difficulty);
    saveAnalysisDepth(settings.analysisDepth ?? 2);
    saveAiPaceMode(aiPaceMode);

    return {
      ok: true,
      waifus,
      activeWaifuId,
      stats,
      sessionStats,
      progress,
      skin,
      pageBg,
      borderByWaifu,
      borderPresets,
      skinPresets,
      squarePresets,
      piecePresets,
      playerProfile,
      achievements,
      settings,
      mediaCount
    };
  } catch {
    return { ok: false, error: 'Không thể đọc file JSON. Hãy kiểm tra tệp sao lưu.' };
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
