import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Move, type Square } from 'chess.js';
import {
  ArrowLeft,
  Flag,
  Frame,
  Palette,
  Settings2,
  Undo2,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap
} from 'lucide-react';
import type {
  AchievementProgressState,
  AchievementStats,
  ActiveMidGameEvent,
  AiPaceMode,
  AvatarBorderConfig,
  BestMoveHint,
  BoardSkinConfig,
  BotMoodState,
  ChatMessage,
  ConquestDifficulty,
  DialogueCategory,
  DialogueDisplay,
  EngineStatusInfo,
  GameResult,
  GameUndoSnapshot,
  InteractionMenuItem,
  LastMatchOutcome,
  MatchStats,
  MoveAnalysis,
  MoveGrade,
  MoveRecord,
  MoveReviewEntry,
  PageBgConfig,
  PendingPromotion,
  PieceCode,
  PieceColor,
  PiecePresetId,
  PieceSymbol,
  PlayerProfile,
  RematchMode,
  SavedBorderPreset,
  SavedPiecePreset,
  SavedSkinPreset,
  SavedSquarePreset,
  SidePreference,
  WaifuCharacter,
  WaifuEventLogEntry,
  WaifuProgress,
  WaifuSkinConfig
} from './types/chess';
import { BOARD_SKIN_PRESETS, PAGE_BG_PRESETS, SAMPLE_WAIFU_TXT } from './data/defaultWaifus';
import {
  chooseBestMoveWithEngine,
  classifyPlayerMove,
  detectTacticalSacrifice,
  evaluateBoard,
  getAnalysisBestMove,
  getMaterialDiff,
  gradeMoveQuality,
  isOpeningBookPosition
} from './utils/chessAi';
import { stockfishManager } from './utils/stockfishWorker';
import { getBorderPresetForElo } from './utils/borderPresets';
import { cleanupOrphanMedia, getMediaData, isIdbRef } from './utils/mediaStore';
import {
  playCaptureSound,
  playCastleSound,
  playCheckSound,
  playEnPassantSound,
  playGameEndSound,
  playMoveSound,
  playPromotionSound
} from './utils/sound';
import {
  createEmptyProgress,
  downloadTextFile,
  loadAchievements,
  loadActiveWaifuId,
  loadAiPaceMode,
  loadAnalysisDepth,
  loadAnalysisEnabled,
  loadBorderByWaifu,
  loadBorderPresets,
  loadDifficulty,
  loadHintEnabled,
  loadMuted,
  loadPageBg,
  loadPiecePresets,
  loadPlayerProfile,
  loadProgress,
  loadSessionStats,
  loadSkin,
  loadSkinPresets,
  loadSquarePresets,
  loadStats,
  loadWaifus,
  migrateInlineMediaToIndexedDb,
  restoreFullBackupJson,
  saveAchievements,
  saveActiveWaifuId,
  saveAiPaceMode,
  saveAnalysisDepth,
  saveAnalysisEnabled,
  saveBorderByWaifu,
  saveBorderPresets,
  saveDifficulty,
  saveHintEnabled,
  saveMuted,
  savePageBg,
  savePiecePresets,
  savePlayerProfile,
  saveProgress,
  saveSessionStats,
  saveSkin,
  saveSkinPresets,
  saveSquarePresets,
  saveStats,
  saveWaifus
} from './utils/storage';
import {
  createDefaultAchievementState,
  DEFAULT_PLAYER_PROFILE,
  evaluateAchievements
} from './utils/achievements';
import {
  formatWaifuTxt,
  getEmotionForCategory,
  parseWaifuTxt,
  pickDialogueLine,
  validateWaifuDraft
} from './utils/waifuParser';
import {
  analyzePlayerChat,
  applyAffectionGain,
  composeAiModifiers,
  computeAffectionDelta,
  computeAiThinkDelayMs,
  createCalmMood,
  evaluateFracturedOnChat,
  evaluateFracturedOnPlayerBlunder,
  finalizeBluffInfo,
  getDifficultyConfig,
  getEndGameEventContent,
  getMoodPreset,
  getRelationshipStatus,
  PACE_MODE_CONFIG,
  pickFracturedLine,
  pickRematchLine,
  resolveRematchSide,
  tickMoodAndEvent,
  tryCreateBluffPrompt,
  tryHealFracturedOnGameEnd,
  tryTriggerMidGameEvent
} from './utils/waifuSystems';
import {
  applyClassToChatAffection,
  applyClassToEndGameAffection,
  getClassBluffRevealChance,
  getClassEventBoost,
  getClassFracturedResistChance,
  getClassMistakePenaltyFactor,
  getClassMoodTurnMod,
  getClassSoothingHealGoal,
  getPlayerClassDef
} from './utils/playerClasses';
import { collectWaifuMediaRefs, resolveWaifuVisuals } from './utils/waifuSkins';
import { AnalysisPanel } from './components/AnalysisPanel';
import { BorderModal } from './components/BorderModal';
import { CapturedStrip, ChessBoard, type SlidingMoveState } from './components/ChessBoard';
import { CharacterDetailView } from './components/CharacterDetailView';
import { ChatEventsPanel } from './components/ChatEventsPanel';
import { ConfirmUndoModal } from './components/ConfirmUndoModal';
import { EvalBar } from './components/EvalBar';
import { GameOverModal } from './components/GameOverModal';
import { GameReviewModal } from './components/GameReviewModal';
import { LobbyScreen } from './components/LobbyScreen';
import { PromotionModal } from './components/PromotionModal';
import { RosterModal } from './components/RosterModal';
import { SetupModal } from './components/SetupModal';
import { SkinModal } from './components/SkinModal';
import { WaifuEditorModal } from './components/WaifuEditorModal';
import { WaifuHeaderMobile, WaifuPanelDesktop } from './components/WaifuPanel';

function resolveSide(pref: SidePreference): PieceColor {
  if (pref === 'random') {
    return Math.random() < 0.5 ? 'w' : 'b';
  }
  return pref;
}

function buildMoveRecordsFromSan(
  sanList: string[],
  gradesByPly: Record<number, MoveGrade>
): MoveRecord[] {
  const records: MoveRecord[] = [];
  for (let i = 0; i < sanList.length; i += 2) {
    records.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: sanList[i],
      black: sanList[i + 1],
      whiteGrade: gradesByPly[i],
      blackGrade: gradesByPly[i + 1]
    });
  }
  return records;
}

function appendEventLog(
  current: WaifuProgress,
  entry: Omit<WaifuEventLogEntry, 'id' | 'timestamp'>
): WaifuProgress {
  const nextEntry: WaifuEventLogEntry = {
    ...entry,
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now()
  };
  const nextLog = [...(current.eventLog || []), nextEntry].slice(-80);
  return {
    ...current,
    eventLog: nextLog
  };
}

export default function App() {
  const [waifus, setWaifus] = useState<WaifuCharacter[]>(() => loadWaifus());
  const [activeWaifuId, setActiveWaifuId] = useState<string>(() =>
    loadActiveWaifuId(loadWaifus())
  );
  const [statsMap, setStatsMap] = useState<Record<string, MatchStats>>(() =>
    loadStats()
  );
  const [sessionStatsMap, setSessionStatsMap] = useState<Record<string, MatchStats>>(() =>
    loadSessionStats()
  );
  const [progressMap, setProgressMap] = useState<Record<string, WaifuProgress>>(() =>
    loadProgress()
  );
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [analysisEnabled, setAnalysisEnabled] = useState<boolean>(() =>
    loadAnalysisEnabled()
  );
  const [analysisDepth, setAnalysisDepth] = useState<number>(() =>
    loadAnalysisDepth()
  );
  const [hintEnabled, setHintEnabled] = useState<boolean>(() => loadHintEnabled());
  const [engineStatus, setEngineStatus] = useState<EngineStatusInfo>(() =>
    stockfishManager.getStatus()
  );
  const [difficulty, setDifficulty] = useState<ConquestDifficulty>(() =>
    loadDifficulty()
  );
  const [aiPaceMode, setAiPaceMode] = useState<AiPaceMode>(() => loadAiPaceMode());
  const [skin, setSkin] = useState<BoardSkinConfig>(() => loadSkin());
  const [pageBg, setPageBg] = useState<PageBgConfig>(() => loadPageBg());
  const [viewMode, setViewMode] = useState<'lobby' | 'character' | 'game'>('lobby');
  const [detailWaifuId, setDetailWaifuId] = useState<string | null>(null);
  const [skinInitialTab, setSkinInitialTab] = useState<'page' | 'board' | 'frame' | 'squares' | 'pieces' | 'backup' | undefined>(undefined);
  const [sidePreference, setSidePreference] = useState<SidePreference>('w');
  const [rightTab, setRightTab] = useState<'analysis' | 'chat'>('analysis');
  const [playerProfile, setPlayerProfile] = useState<PlayerProfile>(() => ({ ...DEFAULT_PLAYER_PROFILE }));
  const [achievementState, setAchievementState] = useState<AchievementProgressState>(() =>
    createDefaultAchievementState()
  );

  // Resolved IndexedDB media URLs so <img> renders PNG/JPG/WEBP/SVG/GIF directly
  const [mediaMap, setMediaMap] = useState<Record<string, string>>({});
  const [borderByWaifu, setBorderByWaifu] = useState<Record<string, AvatarBorderConfig>>({});
  const [borderTargetWaifuId, setBorderTargetWaifuId] = useState<string | null>(null);
  const [borderPresets, setBorderPresets] = useState<SavedBorderPreset[]>([]);
  const [skinPresets, setSkinPresets] = useState<SavedSkinPreset[]>([]);
  const [squarePresets, setSquarePresets] = useState<SavedSquarePreset[]>([]);
  const [piecePresets, setPiecePresets] = useState<SavedPiecePreset[]>([]);
  const [wallpaperPreviewUrl, setWallpaperPreviewUrl] = useState<string | null>(null);
  const wallpaperPreviewRef = useRef<string | null>(null);

  const handlePreviewWallpaper = useCallback((nextUrl: string | null) => {
    const prev = wallpaperPreviewRef.current;
    if (prev && prev !== nextUrl && prev.startsWith('blob:')) {
      URL.revokeObjectURL(prev);
    }
    wallpaperPreviewRef.current = nextUrl;
    setWallpaperPreviewUrl(nextUrl);
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('has-custom-page-bg');
    return () => {
      const prev = wallpaperPreviewRef.current;
      if (prev && prev.startsWith('blob:')) {
        URL.revokeObjectURL(prev);
      }
    };
  }, []);

  const activeWaifu = useMemo(
    () => waifus.find((w) => w.id === activeWaifuId) ?? waifus[0],
    [waifus, activeWaifuId]
  );

  const activeStats: MatchStats = statsMap[activeWaifu.id] ?? {
    wins: 0,
    losses: 0,
    draws: 0
  };
  const activeSessionStats: MatchStats = sessionStatsMap[activeWaifu.id] ?? {
    wins: 0,
    losses: 0,
    draws: 0
  };

  const activeProgress: WaifuProgress = progressMap[activeWaifu.id] ?? createEmptyProgress();

  // Chess state
  const chessRef = useRef<Chess>(new Chess());
  const [fen, setFen] = useState<string>(() => chessRef.current.fen());
  const [playerColor, setPlayerColor] = useState<PieceColor>('w');
  const [flipped, setFlipped] = useState<boolean>(false);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalTargets, setLegalTargets] = useState<Set<Square>>(new Set());
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [historySan, setHistorySan] = useState<string[]>([]);
  const [moveRecords, setMoveRecords] = useState<MoveRecord[]>([]);
  const [evalWhiteCp, setEvalWhiteCp] = useState<number>(0);
  const [lastAnalysis, setLastAnalysis] = useState<MoveAnalysis | null>(null);
  const [bestMoveHint, setBestMoveHint] = useState<BestMoveHint | null>(null);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [thinkingLabel, setThinkingLabel] = useState<string>('');
  const [slidingMove, setSlidingMove] = useState<SlidingMoveState | null>(null);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(
    null
  );

  // Mood, mid-game events, chat & safe undo
  const [moodState, setMoodState] = useState<BotMoodState>(() => createCalmMood());
  const [activeEvent, setActiveEvent] = useState<ActiveMidGameEvent | null>(null);
  const [eventCooldownLeft, setEventCooldownLeft] = useState<number>(0);
  const [eventToast, setEventToast] = useState<{
    title: string;
    detail: string;
    tone: 'mid' | 'milestone';
  } | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [confirmUndoMsg, setConfirmUndoMsg] = useState<string | null>(null);

  // Modals
  const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
  const [showBorderModal, setShowBorderModal] = useState<boolean>(false);
  const [showRoster, setShowRoster] = useState<boolean>(false);
  const [showSkinModal, setShowSkinModal] = useState<boolean>(false);
  const [showGameOverModal, setShowGameOverModal] = useState<boolean>(false);
  const [showGameReview, setShowGameReview] = useState<boolean>(false);
  const [moveReviewEntries, setMoveReviewEntries] = useState<MoveReviewEntry[]>([]);
  const [editorTarget, setEditorTarget] = useState<{
    open: boolean;
    waifu: WaifuCharacter | null;
  }>({ open: false, waifu: null });

  const [dialogue, setDialogue] = useState<DialogueDisplay>(() => ({
    text: '',
    emotion: 'neutral',
    label: 'Tự tin',
    category: 'START',
    nonce: 0
  }));

  const aiTimerRef = useRef<number | null>(null);
  const waitTimerRef = useRef<number | null>(null);
  const skipWaitResolveRef = useRef<(() => void) | null>(null);
  const slideKeyRef = useRef<number>(1);
  const toastTimerRef = useRef<number | null>(null);
  const gameSessionRef = useRef<number>(0);
  const lastSpokenByCatRef = useRef<Record<string, string>>({});
  const lastEventIdRef = useRef<string | undefined>(undefined);
  const lastChatReplyRef = useRef<string | undefined>(undefined);
  const moveGradesRef = useRef<Record<number, MoveGrade>>({});
  const bestHintRef = useRef<BestMoveHint | null>(null);
  const secondBestScoreRef = useRef<number | null>(null);
  const undoStackRef = useRef<GameUndoSnapshot[]>([]);
  const midGameAffectionBonusRef = useRef<number>(0);
  const bluffCooldownRef = useRef<number>(0);
  const playerBlunderCountRef = useRef<number>(0);
  const lastMatchOutcomeRef = useRef<LastMatchOutcome>('draw');
  const moveReviewEntriesRef = useRef<MoveReviewEntry[]>(moveReviewEntries);
  const achStateRef = useRef<AchievementProgressState>(achievementState);
  const gameMoveFlagsRef = useRef<{
    usedUndo: boolean;
    usedHint: boolean;
    usedAnalysis: boolean;
    minPlayerEvalCp: number;
    bluffOccurred: boolean;
    moodBoostedThisGame: boolean;
    isRematch: boolean;
    previousOutcome: LastMatchOutcome | null;
  }>({
    usedUndo: false,
    usedHint: false,
    usedAnalysis: false,
    minPlayerEvalCp: 0,
    bluffOccurred: false,
    moodBoostedThisGame: false,
    isRematch: false,
    previousOutcome: null
  });

  // Keep refs synced for async AI callbacks
  const moodRef = useRef<BotMoodState>(moodState);
  const activeEventRef = useRef<ActiveMidGameEvent | null>(activeEvent);
  const cooldownRef = useRef<number>(eventCooldownLeft);
  const difficultyRef = useRef<ConquestDifficulty>(difficulty);
  const aiPaceModeRef = useRef<AiPaceMode>(aiPaceMode);
  const analysisDepthRef = useRef<number>(analysisDepth);
  const progressMapRef = useRef<Record<string, WaifuProgress>>(progressMap);
  const playerProfileRef = useRef<PlayerProfile>(playerProfile);
  const menuBluffModRef = useRef<number>(0);
  const menuEventBoostRef = useRef<number>(0);

  useEffect(() => {
    playerProfileRef.current = playerProfile;
  }, [playerProfile]);

  useEffect(() => {
    achStateRef.current = achievementState;
  }, [achievementState]);

  useEffect(() => {
    aiPaceModeRef.current = aiPaceMode;
  }, [aiPaceMode]);

  useEffect(() => {
    moveReviewEntriesRef.current = moveReviewEntries;
  }, [moveReviewEntries]);

  useEffect(() => {
    moodRef.current = moodState;
  }, [moodState]);
  useEffect(() => {
    activeEventRef.current = activeEvent;
  }, [activeEvent]);
  useEffect(() => {
    cooldownRef.current = eventCooldownLeft;
  }, [eventCooldownLeft]);
  useEffect(() => {
    difficultyRef.current = difficulty;
  }, [difficulty]);
  useEffect(() => {
    analysisDepthRef.current = analysisDepth;
  }, [analysisDepth]);
  useEffect(() => {
    progressMapRef.current = progressMap;
  }, [progressMap]);

  // Subscribe to Stockfish Worker status & kick off non-blocking initialization
  useEffect(() => {
    const unsub = stockfishManager.subscribe(setEngineStatus);
    stockfishManager.init().catch(() => {});
    return unsub;
  }, []);

  // One-time migration of inline heavy Base64 data URLs + load IndexedDB libraries
  useEffect(() => {
    let cancelled = false;
    migrateInlineMediaToIndexedDb(waifus, skin).then((res) => {
      if (cancelled || res.migratedCount === 0) return;
      setWaifus(res.waifus);
      setSkin(res.skin);
    });
    Promise.all([
      loadBorderByWaifu(),
      loadBorderPresets(),
      loadSkinPresets(),
      loadSquarePresets(),
      loadPiecePresets(),
      loadPlayerProfile(),
      loadAchievements()
    ]).then(([borders, bPresets, sPresets, sqPresets, pPresets, profile, achs]) => {
      if (cancelled) return;
      setBorderByWaifu(borders);
      setBorderPresets(bPresets);
      setSkinPresets(sPresets);
      setSquarePresets(sqPresets);
      setPiecePresets(pPresets);
      setPlayerProfile(profile);
      setAchievementState(achs);
      achStateRef.current = achs;
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resolve all idb: references referenced by waifus, skin layers & avatar borders
  useEffect(() => {
    const refs = new Set<string>();
    for (const w of waifus) {
      for (const ref of collectWaifuMediaRefs(w)) {
        if (isIdbRef(ref)) refs.add(ref);
      }
    }
    if (isIdbRef(skin.boardImage)) refs.add(skin.boardImage);
    if (isIdbRef(skin.boardBorderImage)) refs.add(skin.boardBorderImage);
    if (isIdbRef(skin.frameBgImage)) refs.add(skin.frameBgImage);
    if (isIdbRef(skin.lightSquareImage)) refs.add(skin.lightSquareImage);
    if (isIdbRef(skin.darkSquareImage)) refs.add(skin.darkSquareImage);
    if (isIdbRef(pageBg.image)) refs.add(pageBg.image);
    for (const ref of Object.values(skin.customPieces)) {
      if (isIdbRef(ref)) refs.add(ref);
    }
    for (const sp of squarePresets) {
      if (isIdbRef(sp.config.lightSquareImage)) refs.add(sp.config.lightSquareImage);
      if (isIdbRef(sp.config.darkSquareImage)) refs.add(sp.config.darkSquareImage);
    }
    for (const pp of piecePresets) {
      for (const ref of Object.values(pp.customPieces ?? {})) {
        if (isIdbRef(ref)) refs.add(ref);
      }
    }
    for (const b of Object.values(borderByWaifu)) {
      if (isIdbRef(b.frameImage)) refs.add(b.frameImage);
    }
    if (isIdbRef(playerProfile.avatar)) refs.add(playerProfile.avatar);
    for (const sp of borderPresets) {
      if (isIdbRef(sp.config.frameImage)) refs.add(sp.config.frameImage);
    }

    if (refs.size === 0) return;
    let cancelled = false;
    Promise.all(
      Array.from(refs).map(async (ref) => [ref, await getMediaData(ref)] as const)
    ).then((pairs) => {
      if (cancelled) return;
      setMediaMap((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const [ref, data] of pairs) {
          if (data && next[ref] !== data) {
            next[ref] = data;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [waifus, skin, pageBg.image, squarePresets, piecePresets, borderByWaifu, borderPresets, playerProfile.avatar]);

  const resolveMediaUrl = useCallback(
    (ref?: string) => {
      if (!ref) return '';
      if (isIdbRef(ref)) return mediaMap[ref] ?? '';
      return ref;
    },
    [mediaMap]
  );

  const resolvedSkin = useMemo<BoardSkinConfig>(() => {
    const customPieces: BoardSkinConfig['customPieces'] = {};
    for (const [code, ref] of Object.entries(skin.customPieces)) {
      const url = resolveMediaUrl(ref);
      if (url) {
        customPieces[code as keyof BoardSkinConfig['customPieces']] = url;
      }
    }
    return {
      ...skin,
      boardImage: resolveMediaUrl(skin.boardImage),
      boardBorderImage: resolveMediaUrl(skin.boardBorderImage),
      frameBgImage: resolveMediaUrl(skin.frameBgImage),
      lightSquareImage: resolveMediaUrl(skin.lightSquareImage),
      darkSquareImage: resolveMediaUrl(skin.darkSquareImage),
      customPieces
    };
  }, [skin, resolveMediaUrl]);

  // Effective page backdrop (supports optional Auto-by-Waifu preset unless manually locked)
  const effectivePageBg = useMemo<PageBgConfig>(() => {
    if (pageBg.autoByWaifu && !pageBg.lockedManual && activeWaifu.pageBgPreset) {
      const match = PAGE_BG_PRESETS.find((p) => p.id === activeWaifu.pageBgPreset);
      if (match) {
        return {
          ...pageBg,
          presetId: match.id,
          color: match.color,
          gradient: match.gradient,
          overlayTone: match.overlayTone,
          overlayOpacity: match.overlayOpacity,
          image: ''
        };
      }
    }
    return pageBg;
  }, [pageBg, activeWaifu.pageBgPreset]);

  const resolvedPageBgImage = useMemo(
    () => wallpaperPreviewUrl || resolveMediaUrl(effectivePageBg.image),
    [wallpaperPreviewUrl, effectivePageBg.image, resolveMediaUrl]
  );

  const activeBorderConfig = useMemo<AvatarBorderConfig>(() => {
    return borderByWaifu[activeWaifu.id] ?? getBorderPresetForElo(activeWaifu.elo).config;
  }, [borderByWaifu, activeWaifu.id, activeWaifu.elo]);

  const resolvedActiveBorder = useMemo<AvatarBorderConfig>(() => {
    return {
      ...activeBorderConfig,
      frameImage: resolveMediaUrl(activeBorderConfig.frameImage)
    };
  }, [activeBorderConfig, resolveMediaUrl]);

  const showToast = useCallback(
    (title: string, detail: string, tone: 'mid' | 'milestone' = 'mid') => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setEventToast({ title, detail, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setEventToast(null);
      }, 4200);
    },
    []
  );

  const recordAchievement = useCallback(
    (updater: (stats: AchievementStats) => AchievementStats) => {
      const cur = achStateRef.current;
      const nextStats = updater(cur.stats);
      const { nextState, newlyUnlocked } = evaluateAchievements({
        ...cur,
        stats: nextStats
      });
      achStateRef.current = nextState;
      setAchievementState(nextState);
      saveAchievements(nextState).catch(() => {});
      if (newlyUnlocked.length > 0) {
        const first = newlyUnlocked[0];
        const extra = newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1})` : '';
        showToast(`Thành tựu: ${first.name}${extra}`, first.condition, 'milestone');
      }
    },
    [showToast]
  );

  const syncRelationshipAchievementStats = useCallback(
    (progMap: Record<string, WaifuProgress>) => {
      let maxAff = 0;
      let maxLvl = 1;
      let totalMilestones = 0;
      const endEvents = new Set<string>();
      for (const p of Object.values(progMap)) {
        if ((p.affection ?? 0) > maxAff) maxAff = p.affection;
        for (const lv of p.unlockedLevels ?? []) {
          if (lv > maxLvl) maxLvl = lv;
          if (lv > 1) totalMilestones += 1;
        }
        for (const ev of p.unlockedEvents ?? []) {
          if (ev.startsWith('end:')) endEvents.add(ev);
        }
      }
      return { maxAff, maxLvl, totalMilestones, endEventsCount: endEvents.size };
    },
    []
  );

  const speakCategory = useCallback(
    (waifu: WaifuCharacter, category: DialogueCategory) => {
      const last = lastSpokenByCatRef.current[`${waifu.id}:${category}`];
      const line = pickDialogueLine(waifu, category, last);
      lastSpokenByCatRef.current[`${waifu.id}:${category}`] = line;
      const meta = getEmotionForCategory(category);
      setDialogue((prev) => ({
        text: line,
        emotion: meta.emotion,
        label: meta.label,
        category,
        nonce: prev.nonce + 1
      }));
      return line;
    },
    []
  );

  const speakCustom = useCallback(
    (
      text: string,
      category: 'EVENT' | 'CHAT' | 'THINKING',
      labelOverride?: string
    ) => {
      const meta = getEmotionForCategory(category);
      setDialogue((prev) => ({
        text,
        emotion: meta.emotion,
        label: labelOverride || meta.label,
        category,
        nonce: prev.nonce + 1
      }));
    },
    []
  );

  const clearAiTimer = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (waitTimerRef.current !== null) {
      window.clearTimeout(waitTimerRef.current);
      waitTimerRef.current = null;
    }
    if (skipWaitResolveRef.current) {
      const resolve = skipWaitResolveRef.current;
      skipWaitResolveRef.current = null;
      resolve();
    }
  }, []);

  const handleSkipAiWait = useCallback(() => {
    if (waitTimerRef.current !== null) {
      window.clearTimeout(waitTimerRef.current);
      waitTimerRef.current = null;
    }
    if (skipWaitResolveRef.current) {
      const resolve = skipWaitResolveRef.current;
      skipWaitResolveRef.current = null;
      resolve();
    }
  }, []);

  const pushUndoSnapshot = useCallback(() => {
    const snap: GameUndoSnapshot = {
      fen: chessRef.current.fen(),
      historySan: [...chessRef.current.history()],
      moveRecords: moveRecords.map((r) => ({ ...r })),
      lastMove: lastMove ? { ...lastMove } : null,
      lastAnalysis: lastAnalysis ? { ...lastAnalysis } : null,
      evalWhiteCp,
      moodState: { ...moodRef.current },
      activeEvent: activeEventRef.current
        ? { ...activeEventRef.current, event: { ...activeEventRef.current.event } }
        : null,
      eventCooldownLeft: cooldownRef.current
    };
    undoStackRef.current.push(snap);
    if (undoStackRef.current.length > 60) {
      undoStackRef.current.shift();
    }
  }, [moveRecords, lastMove, lastAnalysis, evalWhiteCp]);

  const recordOutcome = useCallback(
    (
      waifu: WaifuCharacter,
      outcome: 'win' | 'loss' | 'draw',
      moveCount: number
    ) => {
      setStatsMap((prev) => {
        const cur = prev[waifu.id] ?? { wins: 0, losses: 0, draws: 0 };
        const updated: MatchStats = {
          wins: cur.wins + (outcome === 'win' ? 1 : 0),
          losses: cur.losses + (outcome === 'loss' ? 1 : 0),
          draws: cur.draws + (outcome === 'draw' ? 1 : 0)
        };
        const next = { ...prev, [waifu.id]: updated };
        saveStats(next);
        return next;
      });

      setSessionStatsMap((prev) => {
        const cur = prev[waifu.id] ?? { wins: 0, losses: 0, draws: 0 };
        const updated: MatchStats = {
          wins: cur.wins + (outcome === 'win' ? 1 : 0),
          losses: cur.losses + (outcome === 'loss' ? 1 : 0),
          draws: cur.draws + (outcome === 'draw' ? 1 : 0)
        };
        const next = { ...prev, [waifu.id]: updated };
        saveSessionStats(next);
        return next;
      });

      const affOutcome = outcome === 'win' ? 'win' : outcome === 'draw' ? 'draw' : 'lose';
      const lastOutcomeKey: LastMatchOutcome =
        outcome === 'win' ? 'win' : outcome === 'draw' ? 'draw' : 'loss';
      lastMatchOutcomeRef.current = lastOutcomeKey;

      const activeClass = playerProfileRef.current.playerClass;
      const activeClassDef = getPlayerClassDef(activeClass);
      const bluffOccurredThisMatch =
        gameMoveFlagsRef.current.bluffOccurred ||
        moveReviewEntriesRef.current.some((e) => Boolean(e.bluffInfo));

      const rawDeltaBase = computeAffectionDelta(
        affOutcome,
        difficultyRef.current,
        moveCount,
        midGameAffectionBonusRef.current
      );
      const classEndAdj = applyClassToEndGameAffection(activeClass, rawDeltaBase, {
        outcome: affOutcome,
        playerBlunderCount: playerBlunderCountRef.current,
        hadBluff: bluffOccurredThisMatch,
        isRematch: gameMoveFlagsRef.current.isRematch
      });
      const rawDelta = classEndAdj.delta;
      const diffCfg = getDifficultyConfig(difficultyRef.current);

      const currentProgress = progressMapRef.current[waifu.id] ?? createEmptyProgress();
      const playerBlunders = playerBlunderCountRef.current;
      const healRes = tryHealFracturedOnGameEnd(currentProgress, lastOutcomeKey, playerBlunders);
      const stillFractured = healRes.nextProgress.fracturedState ?? null;
      const fracturedBlockedAffection = Boolean(stillFractured) && rawDelta > 0;
      const delta = fracturedBlockedAffection ? 0 : rawDelta;

      const { nextProgress: gainedProgress, newlyUnlocked } = applyAffectionGain(
        waifu,
        healRes.nextProgress,
        delta
      );

      // End-game event tracking (from Waifu's perspective: WIN = waifu won)
      const waifuOutcomeKey: 'WIN' | 'LOSE' | 'DRAW' =
        outcome === 'win' ? 'LOSE' : outcome === 'loss' ? 'WIN' : 'DRAW';
      const endEvKey = `end:${waifuOutcomeKey}`;
      const isNewEndEvent = !gainedProgress.unlockedEvents.includes(endEvKey);
      const endEv = getEndGameEventContent(waifu, waifuOutcomeKey);

      let updatedProgress: WaifuProgress = {
        ...gainedProgress,
        unlockedEvents: isNewEndEvent
          ? [...gainedProgress.unlockedEvents, endEvKey]
          : gainedProgress.unlockedEvents
      };

      if (healRes.healed) {
        updatedProgress = appendEventLog(updatedProgress, {
          kind: 'fractured',
          title: `Hóa giải trạng thái “${healRes.healed.label}”`,
          detail: 'Chiến thắng chuẩn xác (0 Blunder) đã làm dịu lại mối quan hệ!',
          waifuId: waifu.id
        });
        showToast(
          `Đã hóa giải “${healRes.healed.label}”`,
          'Chiến thắng 0 Blunder giúp mở khóa lại điểm thân mật!',
          'milestone'
        );
      }

      // Compute post-game Mindgame/Bluff summary (never spoiled during play)
      const bluffMoves = moveReviewEntriesRef.current.filter((e) => Boolean(e.bluffInfo));
      const genuineBluffs = bluffMoves.filter((e) => e.bluffInfo && !e.bluffInfo.truthful).length;
      const truthfulCount = bluffMoves.length - genuineBluffs;
      const bluffSummary =
        bluffMoves.length > 0
          ? { total: bluffMoves.length, genuineBluffs, truthful: truthfulCount }
          : undefined;

      if (bluffSummary) {
        updatedProgress = appendEventLog(updatedProgress, {
          kind: 'bluff',
          title: `Tổng kết tâm lý chiến (${bluffSummary.total} lần)`,
          detail: `${bluffSummary.genuineBluffs} bluff thật · ${bluffSummary.truthful} nói thật. Mở Game Review để xem từng nước.`,
          waifuId: waifu.id
        });
      }

      updatedProgress = appendEventLog(updatedProgress, {
        kind: 'end_game',
        title: endEv.title,
        detail: fracturedBlockedAffection
          ? `${outcome === 'win' ? 'Bạn thắng' : outcome === 'draw' ? 'Hòa cờ' : 'Bạn thua'} · Tạm khóa +thân mật (${stillFractured?.label})`
          : `${outcome === 'win' ? 'Bạn thắng' : outcome === 'draw' ? 'Hòa cờ' : 'Bạn thua'} · +${delta} Thân mật (${diffCfg.label})`,
        waifuId: waifu.id
      });

      for (const ms of newlyUnlocked) {
        updatedProgress = appendEventLog(updatedProgress, {
          kind: 'milestone',
          title: `Mở khóa Mốc ${ms.level}: ${ms.name}`,
          detail: ms.description || ms.greeting,
          waifuId: waifu.id
        });
      }

      const syncedProgressMap = { ...progressMapRef.current, [waifu.id]: updatedProgress };
      progressMapRef.current = syncedProgressMap;
      setProgressMap((prev) => {
        const next = { ...prev, [waifu.id]: updatedProgress };
        saveProgress(next);
        return next;
      });

      if (newlyUnlocked.length > 0) {
        const last = newlyUnlocked[newlyUnlocked.length - 1];
        showToast(`Mở khóa Mốc ${last.level}: ${last.name}`, last.description, 'milestone');
      }

      // Evaluate achievement progress for completed game
      const relSummary = syncRelationshipAchievementStats(syncedProgressMap);
      const effElo = Math.max(
        400,
        Math.min(
          3000,
          waifu.elo + composeAiModifiers(difficultyRef.current, moodRef.current, activeEventRef.current).eloDelta
        )
      );
      const flags = gameMoveFlagsRef.current;
      const playedColor = playerColor;
      const wasMoodBoosted = flags.moodBoostedThisGame || moodRef.current.eloDelta > 0;
      const hadBluff = flags.bluffOccurred || bluffMoves.length > 0;
      const diffKey = difficultyRef.current;
      const isHardOrHigher = diffKey === 'pressure' || diffKey === 'deadly';
      const isDeadly = diffKey === 'deadly';
      const fullMoves = Math.max(1, Math.ceil(moveCount / 2));

      recordAchievement((s) => {
        const next: AchievementStats = {
          ...s,
          totalGames: s.totalGames + 1,
          wins: s.wins + (outcome === 'win' ? 1 : 0),
          losses: s.losses + (outcome === 'loss' ? 1 : 0),
          draws: s.draws + (outcome === 'draw' ? 1 : 0),
          winStreak: outcome === 'win' ? s.winStreak + 1 : 0,
          bestWinStreak:
            outcome === 'win' ? Math.max(s.bestWinStreak, s.winStreak + 1) : s.bestWinStreak,
          winsAsWhite: s.winsAsWhite + (outcome === 'win' && playedColor === 'w' ? 1 : 0),
          winsAsBlack: s.winsAsBlack + (outcome === 'win' && playedColor === 'b' ? 1 : 0),
          fastestWinMoves:
            outcome === 'win'
              ? s.fastestWinMoves === 0
                ? fullMoves
                : Math.min(s.fastestWinMoves, fullMoves)
              : s.fastestWinMoves,
          longestWinMoves:
            outcome === 'win' ? Math.max(s.longestWinMoves, fullMoves) : s.longestWinMoves,
          zeroBlunderWins: s.zeroBlunderWins + (outcome === 'win' && playerBlunders === 0 ? 1 : 0),
          comebackWins:
            s.comebackWins + (outcome === 'win' && flags.minPlayerEvalCp <= -300 ? 1 : 0),
          maxEloBeaten: outcome === 'win' ? Math.max(s.maxEloBeaten, effElo) : s.maxEloBeaten,
          maxEloDrawn: outcome === 'draw' ? Math.max(s.maxEloDrawn, effElo) : s.maxEloDrawn,
          winsVs1500: s.winsVs1500 + (outcome === 'win' && effElo >= 1500 ? 1 : 0),
          winsVs1800: s.winsVs1800 + (outcome === 'win' && effElo >= 1800 ? 1 : 0),
          winsVs2000: s.winsVs2000 + (outcome === 'win' && effElo >= 2000 ? 1 : 0),
          winsVs2200: s.winsVs2200 + (outcome === 'win' && effElo >= 2200 ? 1 : 0),
          winsVs2400: s.winsVs2400 + (outcome === 'win' && effElo >= 2400 ? 1 : 0),
          winsVs2600: s.winsVs2600 + (outcome === 'win' && effElo >= 2600 ? 1 : 0),
          winsVs2800: s.winsVs2800 + (outcome === 'win' && effElo >= 2800 ? 1 : 0),
          winsVs3000: s.winsVs3000 + (outcome === 'win' && effElo >= 3000 ? 1 : 0),
          winsHardDifficulty: s.winsHardDifficulty + (outcome === 'win' && isHardOrHigher ? 1 : 0),
          winsDeadlyDifficulty: s.winsDeadlyDifficulty + (outcome === 'win' && isDeadly ? 1 : 0),
          winsVsMoodBoosted: s.winsVsMoodBoosted + (outcome === 'win' && wasMoodBoosted ? 1 : 0),
          winsAfterBluff: s.winsAfterBluff + (outcome === 'win' && hadBluff ? 1 : 0),
          revengeWins:
            s.revengeWins +
            (outcome === 'win' && flags.isRematch && flags.previousOutcome === 'loss' ? 1 : 0),
          fracturedHealed: s.fracturedHealed + (healRes.healed ? 1 : 0),
          maxAffectionReached: Math.max(s.maxAffectionReached, relSummary.maxAff),
          maxLevelReached: Math.max(s.maxLevelReached, relSummary.maxLvl),
          unlockedMilestonesTotal: Math.max(s.unlockedMilestonesTotal, relSummary.totalMilestones),
          endEventsUnlocked: Math.max(s.endEventsUnlocked, relSummary.endEventsCount),
          uniqueOpponentsBeatenIds:
            outcome === 'win' && !s.uniqueOpponentsBeatenIds.includes(waifu.id)
              ? [...s.uniqueOpponentsBeatenIds, waifu.id]
              : s.uniqueOpponentsBeatenIds,
          noUndoWins: s.noUndoWins + (outcome === 'win' && !flags.usedUndo ? 1 : 0),
          noHintWins: s.noHintWins + (outcome === 'win' && !flags.usedHint ? 1 : 0),
          noAnalysisWins: s.noAnalysisWins + (outcome === 'win' && !flags.usedAnalysis ? 1 : 0)
        };
        return next;
      });

      const resolvedEndVisuals = resolveWaifuVisuals(waifu);
      const skinEndCg =
        waifuOutcomeKey === 'WIN'
          ? resolvedEndVisuals.cgWin
          : waifuOutcomeKey === 'LOSE'
            ? resolvedEndVisuals.cgLose
            : resolvedEndVisuals.cgDraw;

      return {
        affectionDelta: delta,
        difficultyLabel: diffCfg.label,
        unlockedMilestones: newlyUnlocked,
        endEventTitle: endEv.title,
        endEventDialogue: endEv.dialogue,
        endEventCg:
          newlyUnlocked[newlyUnlocked.length - 1]?.cgImage || skinEndCg || endEv.cgImage,
        isNewEndEvent,
        bluffSummary,
        fracturedBlockedAffection,
        fracturedHealed: Boolean(healRes.healed),
        fracturedTriggeredLabel: stillFractured?.label,
        playerBlunderCount: playerBlunders,
        activeClassBadge: activeClassDef.badgeLabel,
        classBonusNote: !fracturedBlockedAffection ? classEndAdj.note : undefined
      };
    },
    [playerColor, recordAchievement, showToast, syncRelationshipAchievementStats]
  );

  const finalizeGameIfOver = useCallback(
    (chess: Chess, waifu: WaifuCharacter, myColor: PieceColor): boolean => {
      if (!chess.isGameOver()) return false;

      const hist = chess.history();
      const mat = getMaterialDiff(chess);
      const playerCaps =
        myColor === 'w' ? mat.capturedByWhite.length : mat.capturedByBlack.length;
      const aiCaps =
        myColor === 'w' ? mat.capturedByBlack.length : mat.capturedByWhite.length;

      let status: GameResult['status'] = 'draw';
      let winner: PieceColor | null = null;
      let reason = 'Ván cờ kết thúc hòa.';
      let category: DialogueCategory = 'DRAW';
      let soundOutcome: 'win' | 'loss' | 'draw' = 'draw';

      if (chess.isCheckmate()) {
        status = 'checkmate';
        const loser = chess.turn();
        winner = loser === 'w' ? 'b' : 'w';
        if (winner === myColor) {
          reason = 'Bạn đã chiếu hết đối thủ!';
          category = 'LOSE';
          soundOutcome = 'win';
        } else {
          reason = `${waifu.name} đã chiếu hết vua của bạn.`;
          category = 'WIN';
          soundOutcome = 'loss';
        }
      } else if (chess.isStalemate()) {
        status = 'stalemate';
        reason = 'Hòa do hết nước đi hợp lệ (Stalemate).';
      } else if (chess.isThreefoldRepetition()) {
        status = 'draw';
        reason = 'Hòa do lặp lại thế cờ 3 lần.';
      } else if (chess.isInsufficientMaterial()) {
        status = 'draw';
        reason = 'Hòa do không đủ lực lượng chiếu hết.';
      } else if (chess.isDraw()) {
        status = 'draw';
        reason = 'Hòa theo luật 50 nước không ăn quân hoặc đẩy tốt.';
      }

      const endRewards = recordOutcome(waifu, soundOutcome, hist.length);
      if (status === 'stalemate') {
        recordAchievement((s) => ({ ...s, stalemates: s.stalemates + 1 }));
      }
      speakCategory(waifu, category);
      playGameEndSound(soundOutcome, muted);
      setBestMoveHint(null);
      bestHintRef.current = null;
      setGameResult({
        status,
        winner,
        reason,
        moveCount: hist.length,
        playerCaptures: playerCaps,
        aiCaptures: aiCaps,
        ...endRewards
      });
      setShowGameOverModal(true);
      return true;
    },
    [muted, recordAchievement, recordOutcome, speakCategory]
  );

  // Recompute best move suggestion using dedicated analysisDepth (never weakens bot ELO)
  useEffect(() => {
    if (gameResult || isThinking || (!hintEnabled && !analysisEnabled)) {
      if (!hintEnabled) {
        setBestMoveHint(null);
      }
      return;
    }
    if (chessRef.current.turn() !== playerColor) return;

    const timer = window.setTimeout(() => {
      if (chessRef.current.isGameOver()) return;
      const res = getAnalysisBestMove(chessRef.current, analysisDepth);
      bestHintRef.current = res.bestMove;
      secondBestScoreRef.current = res.secondBestScoreCp;
      setBestMoveHint(res.bestMove);
      setEvalWhiteCp(res.evalWhiteCp);
    }, 60);

    return () => window.clearTimeout(timer);
  }, [fen, hintEnabled, analysisEnabled, analysisDepth, gameResult, isThinking, playerColor]);

  const playMoveAudio = useCallback(
    (chess: Chess, move: Move) => {
      if (chess.inCheck()) {
        playCheckSound(muted);
      } else if (move.promotion) {
        playPromotionSound(muted);
      } else if (move.flags.includes('k') || move.flags.includes('q')) {
        playCastleSound(muted);
      } else if (move.flags.includes('e')) {
        playEnPassantSound(muted);
      } else if (move.captured) {
        playCaptureSound(muted);
      } else {
        playMoveSound(muted);
      }
    },
    [muted]
  );

  const handleCancelAi = useCallback(() => {
    clearAiTimer();
    stockfishManager.cancelActiveSearch();
    gameSessionRef.current += 1;
    setIsThinking(false);
    setThinkingLabel('');
    showToast('Đã hủy lượt AI', 'Bạn có thể thử đi lại hoặc bấm Setup để chơi tiếp.', 'mid');
  }, [clearAiTimer, showToast]);

  const scheduleAiMove = useCallback(
    (
      waifu: WaifuCharacter,
      myColor: PieceColor,
      sessionId: number,
      overrideMoveDialogue = false
    ) => {
      clearAiTimer();
      setIsThinking(true);
      setSelectedSquare(null);
      setLegalTargets(new Set());

      setThinkingLabel('Đang cân nhắc...');
      if (!overrideMoveDialogue) {
        setDialogue((prev) => ({
          text: 'Đang phân tích thế trận…',
          emotion: 'thinking',
          label: `${moodRef.current.label} · Nghĩ`,
          category: 'THINKING',
          nonce: prev.nonce + 1
        }));
      }

      const modifiers = composeAiModifiers(
        difficultyRef.current,
        moodRef.current,
        activeEventRef.current
      );

      aiTimerRef.current = window.setTimeout(async () => {
        if (gameSessionRef.current !== sessionId) return;
        const chess = chessRef.current;
        if (chess.isGameOver()) {
          setIsThinking(false);
          setThinkingLabel('');
          return;
        }

        const searchStartedAt =
          typeof performance !== 'undefined' ? performance.now() : Date.now();
        const fenBeforeAi = chess.fen();
        const histBeforeAi = chess.history();
        const evalBeforeAi = evaluateBoard(chess);
        const curProg = progressMapRef.current[waifu.id] ?? createEmptyProgress();
        const isFractured = Boolean(curProg.fracturedState);
        const isInCheckNow = chess.inCheck();
        const matNow = getMaterialDiff(chess);
        const totalPieces = chess
          .board()
          .flat()
          .filter(Boolean).length;
        const isEndgameNow = totalPieces <= 12;

        // Mindgame / Bluff check when AI is under pressure (never spoil truthfulness live)
        const aiColor: PieceColor = myColor === 'w' ? 'b' : 'w';
        const evalFromAiCp = aiColor === 'w' ? evalBeforeAi : -evalBeforeAi;
        const playerMatAdv =
          myColor === 'w' ? matNow.whiteAdvantage : -matNow.whiteAdvantage;
        const bluffModFromMenu = menuBluffModRef.current;
        menuBluffModRef.current = 0;
        const bluffPrompt = tryCreateBluffPrompt(
          waifu,
          evalFromAiCp,
          playerMatAdv,
          histBeforeAi.length,
          bluffCooldownRef.current,
          Math.random,
          bluffModFromMenu
        );
        if (bluffPrompt) {
          bluffCooldownRef.current = 3;
          const activeCls = playerProfileRef.current.playerClass;
          const revealChance = getClassBluffRevealChance(activeCls);
          if (revealChance > 0 && Math.random() < revealChance) {
            const clsDef = getPlayerClassDef(activeCls);
            showToast(
              `${clsDef.badgeLabel}: Nghi vấn đòn tâm lý`,
              'Đối thủ vừa tung câu thoại có dấu hiệu nghi binh!',
              'mid'
            );
          }
          setDialogue((prev) => ({
            text: bluffPrompt.line,
            emotion: 'teasing',
            label: 'Đòn tâm lý',
            category: 'EVENT',
            nonce: prev.nonce + 1
          }));
        } else if (bluffCooldownRef.current > 0) {
          bluffCooldownRef.current -= 1;
        }

        const preDelayInfo = computeAiThinkDelayMs({
          paceMode: aiPaceModeRef.current,
          mood: moodRef.current.type,
          fractured: isFractured,
          isBook: histBeforeAi.length < 6,
          isInCheck: isInCheckNow,
          isTenseOrImbalanced: Math.abs(evalFromAiCp) >= 200,
          isEndgame: isEndgameNow,
          isBluff: Boolean(bluffPrompt)
        });
        setThinkingLabel(preDelayInfo.label);

        const choice = await chooseBestMoveWithEngine(
          chess,
          waifu.elo,
          waifu.personality,
          false,
          modifiers,
          6000
        );

        if (gameSessionRef.current !== sessionId) return;
        if (choice.aborted || !choice.move) {
          setIsThinking(false);
          setThinkingLabel('');
          return;
        }
        if (choice.timedOut) {
          showToast('AI vượt thời gian chờ', 'Đã chọn nước tốt nhất tìm được để tránh treo ván.', 'mid');
        }

        const isBook = isOpeningBookPosition(histBeforeAi, choice.move.san);
        const isMajorCapture = Boolean(
          choice.move.captured && ['q', 'r', 'b', 'n'].includes(choice.move.captured)
        );
        const delayPlan = computeAiThinkDelayMs({
          paceMode: aiPaceModeRef.current,
          mood: moodRef.current.type,
          fractured: isFractured,
          isBook,
          isMajorCapture,
          isInCheck: isInCheckNow,
          isTenseOrImbalanced: Math.abs(evalFromAiCp) >= 180,
          isEndgame: isEndgameNow,
          isBluff: Boolean(bluffPrompt)
        });
        setThinkingLabel(delayPlan.label);

        // Enforce human-readable dynamic think delay even if engine finished in 10ms
        const elapsedMs =
          (typeof performance !== 'undefined' ? performance.now() : Date.now()) - searchStartedAt;
        const remainingMs = Math.max(0, delayPlan.totalMs - elapsedMs);
        if (remainingMs > 20) {
          await new Promise<void>((resolve) => {
            skipWaitResolveRef.current = resolve;
            waitTimerRef.current = window.setTimeout(() => {
              waitTimerRef.current = null;
              skipWaitResolveRef.current = null;
              resolve();
            }, remainingMs);
          });
        }

        if (gameSessionRef.current !== sessionId) return;

        const isSac = detectTacticalSacrifice(chess, choice.move);

        let applied: Move | null = null;
        try {
          applied = chess.move(choice.move);
        } catch {
          const fallback = chess.moves({ verbose: true })[0];
          if (fallback) applied = chess.move(fallback);
        }
        if (!applied) {
          setIsThinking(false);
          return;
        }

        const evalAfterAi = evaluateBoard(chess);
        const fenAfterAi = chess.fen();
        const newHist = chess.history();
        const plyIdx = newHist.length - 1;
        const aiGrade = gradeMoveQuality(
          applied.san,
          applied.color,
          evalBeforeAi,
          evalAfterAi,
          null,
          {
            isBookMove: isBook,
            isSacrifice: isSac,
            searchDepth: Math.max(2, choice.depthReached)
          }
        );
        moveGradesRef.current[plyIdx] = aiGrade.grade;

        const bluffInfo = bluffPrompt
          ? finalizeBluffInfo(
              bluffPrompt,
              applied.san,
              applied.to,
              chess.inCheck(),
              Boolean(applied.captured),
              isSac
            )
          : undefined;
        if (bluffInfo) {
          gameMoveFlagsRef.current.bluffOccurred = true;
          recordAchievement((s) => ({
            ...s,
            bluffsEncountered: s.bluffsEncountered + 1,
            genuineBluffsSeen: s.genuineBluffsSeen + (!bluffInfo.truthful ? 1 : 0),
            truthfulBluffsSeen: s.truthfulBluffsSeen + (bluffInfo.truthful ? 1 : 0)
          }));
        }
        if (moodRef.current.eloDelta > 0) {
          gameMoveFlagsRef.current.moodBoostedThisGame = true;
        }

        const reviewEntry: MoveReviewEntry = {
          ply: plyIdx,
          moveNumber: Math.floor(plyIdx / 2) + 1,
          mover: applied.color,
          san: applied.san,
          from: applied.from,
          to: applied.to,
          fenBefore: fenBeforeAi,
          fenAfter: fenAfterAi,
          grade: aiGrade.grade,
          labelVi: aiGrade.labelVi,
          deltaCp: aiGrade.deltaCp,
          evalBeforeWhiteCp: evalBeforeAi,
          evalAfterWhiteCp: evalAfterAi,
          isSacrifice: isSac,
          engineSource: choice.source,
          bluffInfo
        };
        setMoveReviewEntries((prev) => {
          const next = [...prev.slice(0, plyIdx), reviewEntry];
          moveReviewEntriesRef.current = next;
          return next;
        });

        const slideMs = PACE_MODE_CONFIG[aiPaceModeRef.current]?.slideMs ?? 320;
        slideKeyRef.current += 1;
        setSlidingMove({
          from: applied.from,
          to: applied.to,
          key: slideKeyRef.current,
          durationMs: slideMs
        });
        setFen(fenAfterAi);
        setLastMove({ from: applied.from, to: applied.to });
        setHistorySan(newHist);
        setMoveRecords(buildMoveRecordsFromSan(newHist, moveGradesRef.current));
        setEvalWhiteCp(evalAfterAi);
        setIsThinking(false);
        setThinkingLabel('');

        const ticked = tickMoodAndEvent(
          moodRef.current,
          activeEventRef.current,
          cooldownRef.current
        );
        setMoodState(ticked.nextMood);
        setActiveEvent(ticked.nextActiveEvent);
        setEventCooldownLeft(ticked.nextCooldownLeft);

        playMoveAudio(chess, applied);

        if (finalizeGameIfOver(chess, waifu, myColor)) {
          return;
        }

        if (bluffPrompt) {
          // Keep the mindgame line visible without revealing truthfulness live
          return;
        } else if (chess.inCheck()) {
          speakCategory(waifu, 'CHECK');
        } else if (applied.captured) {
          speakCategory(waifu, 'CAPTURE');
        } else if (!overrideMoveDialogue) {
          setDialogue((prev) => ({
            text:
              newHist.length === 1
                ? pickDialogueLine(waifu, 'START')
                : 'Đến lượt anh đấy.',
            emotion: 'neutral',
            label: moodRef.current.label,
            category: 'START',
            nonce: prev.nonce + 1
          }));
        }
      }, 280);
    },
    [clearAiTimer, finalizeGameIfOver, playMoveAudio, recordAchievement, showToast, speakCategory]
  );

  const startNewGame = useCallback(
    (
      targetWaifu: WaifuCharacter = activeWaifu,
      pref: SidePreference = sidePreference,
      rematch?: { mode: RematchMode; lastOutcome: LastMatchOutcome }
    ) => {
      clearAiTimer();
      stockfishManager.cancelActiveSearch();
      gameSessionRef.current += 1;
      const mySession = gameSessionRef.current;

      const resolvedColor = resolveSide(pref);
      const fresh = new Chess();
      chessRef.current = fresh;
      moveGradesRef.current = {};
      bestHintRef.current = null;
      secondBestScoreRef.current = null;
      undoStackRef.current = [];
      midGameAffectionBonusRef.current = 0;
      bluffCooldownRef.current = 0;
      playerBlunderCountRef.current = 0;
      moveReviewEntriesRef.current = [];
      gameMoveFlagsRef.current = {
        usedUndo: false,
        usedHint: hintEnabled,
        usedAnalysis: analysisEnabled,
        minPlayerEvalCp: 0,
        bluffOccurred: false,
        moodBoostedThisGame: false,
        isRematch: Boolean(rematch),
        previousOutcome: rematch?.lastOutcome ?? null
      };

      setPlayerColor(resolvedColor);
      setFlipped(resolvedColor === 'b');
      setFen(fresh.fen());
      setSelectedSquare(null);
      setLegalTargets(new Set());
      setLastMove(null);
      setHistorySan([]);
      setMoveRecords([]);
      setMoveReviewEntries([]);
      setEvalWhiteCp(0);
      setLastAnalysis(null);
      setBestMoveHint(null);
      setGameResult(null);
      setShowGameOverModal(false);
      setShowGameReview(false);
      setPendingPromotion(null);
      setIsThinking(false);
      setThinkingLabel('');
      setSlidingMove(null);

      const initialMood =
        rematch?.mode === 'revenge' ? getMoodPreset('hyped', 2) : createCalmMood();
      setMoodState(initialMood);
      moodRef.current = initialMood;

      setActiveEvent(null);
      setEventCooldownLeft(0);
      setChatMessages([]);
      setConfirmUndoMsg(null);

      if (rematch) {
        const rematchLine = pickRematchLine(targetWaifu, rematch.mode, rematch.lastOutcome);
        const modeLabel =
          rematch.mode === 'revenge'
            ? 'Trả thù ngay'
            : rematch.mode === 'swap'
              ? 'Đổi vai kiểm chứng'
              : 'Nhường lượt dò bài';
        setDialogue((prev) => ({
          text: rematchLine,
          emotion: rematch.mode === 'revenge' ? 'tense' : 'teasing',
          label: `Tái đấu · ${modeLabel}`,
          category: 'START',
          nonce: prev.nonce + 1
        }));
        const curProg = progressMapRef.current[targetWaifu.id] ?? createEmptyProgress();
        const logged = appendEventLog(curProg, {
          kind: 'rematch',
          title: `Tái đấu: ${modeLabel}`,
          detail: `Cầm ${resolvedColor === 'w' ? 'Trắng' : 'Đen'} · “${rematchLine}”`,
          waifuId: targetWaifu.id
        });
        progressMapRef.current = { ...progressMapRef.current, [targetWaifu.id]: logged };
        setProgressMap((prev) => {
          const next = { ...prev, [targetWaifu.id]: logged };
          saveProgress(next);
          return next;
        });
      } else {
        speakCategory(targetWaifu, 'START');
      }

      if (resolvedColor === 'b') {
        scheduleAiMove(targetWaifu, 'b', mySession, true);
      }
    },
    [activeWaifu, clearAiTimer, scheduleAiMove, sidePreference, speakCategory]
  );

  // Opening greeting on first mount
  useEffect(() => {
    speakCategory(activeWaifu, 'START');
    return () => {
      clearAiTimer();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const maybeTriggerMidGameEvent = useCallback(
    (waifu: WaifuCharacter, moveCount: number) => {
      const extraEventBoost =
        getClassEventBoost(playerProfileRef.current.playerClass) + menuEventBoostRef.current;
      menuEventBoostRef.current = 0;
      const triggered = tryTriggerMidGameEvent(
        waifu,
        moveCount,
        cooldownRef.current,
        difficultyRef.current,
        moodRef.current,
        lastEventIdRef.current,
        Math.random,
        extraEventBoost
      );
      if (!triggered) return false;

      lastEventIdRef.current = triggered.id;
      const nextCd = waifu.eventCooldown ?? 3;
      setEventCooldownLeft(nextCd);
      cooldownRef.current = nextCd;

      const active: ActiveMidGameEvent = {
        event: triggered,
        turnsLeft: triggered.durationTurns,
        triggeredAtMove: moveCount
      };
      setActiveEvent(active);
      activeEventRef.current = active;

      if (triggered.moodOverride) {
        const overrideMood = getMoodPreset(triggered.moodOverride, triggered.durationTurns);
        setMoodState(overrideMood);
        moodRef.current = overrideMood;
      }

      const curProgMid = progressMapRef.current[waifu.id] ?? createEmptyProgress();
      const midBlocked = Boolean(curProgMid.fracturedState) && (triggered.affectionDelta ?? 0) > 0;
      const effectiveMidDelta = midBlocked ? 0 : triggered.affectionDelta ?? 0;

      const baseProg = effectiveMidDelta
        ? applyAffectionGain(waifu, curProgMid, effectiveMidDelta).nextProgress
        : curProgMid;
      if (effectiveMidDelta) {
        midGameAffectionBonusRef.current += effectiveMidDelta;
      }
      const loggedMid = appendEventLog(baseProg, {
        kind: 'mid_game',
        title: triggered.title,
        detail: midBlocked
          ? `${triggered.description} (tạm khóa +thân mật do rạn nứt) · "${triggered.dialogue}"`
          : `${triggered.description} · "${triggered.dialogue}"`,
        waifuId: waifu.id
      });
      progressMapRef.current = { ...progressMapRef.current, [waifu.id]: loggedMid };
      setProgressMap((prev) => {
        const next = { ...prev, [waifu.id]: loggedMid };
        saveProgress(next);
        return next;
      });

      setChatMessages((prev) => [
        ...prev,
        {
          id: `chat-ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          sender: 'event',
          text: `${triggered.title} — ${triggered.description}: "${triggered.dialogue}"`,
          timestamp: Date.now()
        }
      ]);
      speakCustom(triggered.dialogue, 'EVENT', triggered.title);
      showToast(triggered.title, triggered.description, 'mid');
      recordAchievement((s) => ({
        ...s,
        midGameEventsTriggered: s.midGameEventsTriggered + 1
      }));
      return true;
    },
    [recordAchievement, showToast, speakCustom]
  );

  const commitPlayerMove = useCallback(
    (from: Square, to: Square, promotion?: PieceSymbol) => {
      const chess = chessRef.current;
      if (gameResult || isThinking || chess.turn() !== playerColor) return false;

      const beforeBest = bestHintRef.current;
      const secondBestScore = secondBestScoreRef.current;
      const fenBefore = chess.fen();
      const histBefore = chess.history();
      const evalBefore = evaluateBoard(chess);

      const candidateVerbose = chess
        .moves({ square: from, verbose: true })
        .find((m) => m.to === to && (!promotion || m.promotion === promotion));
      const isSac = candidateVerbose ? detectTacticalSacrifice(chess, candidateVerbose) : false;

      // Snapshot state BEFORE mutating chess board for safe synchronized Undo
      pushUndoSnapshot();

      let move: Move | null = null;
      try {
        move = chess.move({ from, to, promotion });
      } catch {
        undoStackRef.current.pop();
        return false;
      }
      if (!move) {
        undoStackRef.current.pop();
        return false;
      }

      const evalAfter = evaluateBoard(chess);
      const fenAfter = chess.fen();
      const newHist = chess.history();
      const plyIdx = newHist.length - 1;
      const isBook = isOpeningBookPosition(histBefore, move.san);

      const analysis = gradeMoveQuality(
        move.san,
        move.color,
        evalBefore,
        evalAfter,
        beforeBest,
        {
          isBookMove: isBook,
          isSacrifice: isSac,
          searchDepth: analysisDepthRef.current,
          secondBestScoreCp: secondBestScore
        }
      );
      moveGradesRef.current[plyIdx] = analysis.grade;

      const reviewEntry: MoveReviewEntry = {
        ply: plyIdx,
        moveNumber: Math.floor(plyIdx / 2) + 1,
        mover: move.color,
        san: move.san,
        from: move.from,
        to: move.to,
        fenBefore,
        fenAfter,
        grade: analysis.grade,
        labelVi: analysis.labelVi,
        deltaCp: analysis.deltaCp,
        evalBeforeWhiteCp: evalBefore,
        evalAfterWhiteCp: evalAfter,
        bestMoveBefore: beforeBest,
        isSacrifice: isSac,
        engineSource: stockfishManager.getStatus().source
      };
      setMoveReviewEntries((prev) => {
        const next = [...prev.slice(0, plyIdx), reviewEntry];
        moveReviewEntriesRef.current = next;
        return next;
      });

      // Track player blunders & fractured state ("Căng thẳng" after 3 consecutive blunders)
      const isPlayerBlunder = analysis.grade === 'blunder';
      if (isPlayerBlunder) {
        playerBlunderCountRef.current += 1;
      }
      const activeClsBlunder = playerProfileRef.current.playerClass;
      const isMinorMistake = analysis.grade === 'mistake' || analysis.grade === 'inaccuracy';
      if (isMinorMistake && getClassMistakePenaltyFactor(activeClsBlunder) < 1) {
        // Tactician passive softens minor slip-ups cleanly in analysis feedback
        const factor = getClassMistakePenaltyFactor(activeClsBlunder);
        analysis.deltaCp = Math.round(analysis.deltaCp * factor);
      }
      const curProgForBlunder = progressMapRef.current[activeWaifu.id] ?? createEmptyProgress();
      const fracBlunder = evaluateFracturedOnPlayerBlunder(curProgForBlunder, isPlayerBlunder, {
        resistChance: getClassFracturedResistChance(activeClsBlunder)
      });
      if (fracBlunder.resisted) {
        showToast(
          `${getPlayerClassDef(activeClsBlunder).badgeLabel}: Giữ bình tĩnh`,
          'Đã kháng trạng thái rạn nứt sau nước lỗi!',
          'mid'
        );
      }
      let firedFractured = false;
      if (
        fracBlunder.triggered ||
        (fracBlunder.nextProgress.blunderStreak ?? 0) !== (curProgForBlunder.blunderStreak ?? 0)
      ) {
        let nextProg = fracBlunder.nextProgress;
        if (fracBlunder.triggered) {
          firedFractured = true;
          const fLine = pickFracturedLine(activeWaifu, fracBlunder.triggered.type);
          nextProg = appendEventLog(nextProg, {
            kind: 'fractured',
            title: `Quan hệ rạn nứt: ${fracBlunder.triggered.label}`,
            detail: `${fracBlunder.triggered.reason} · Tạm khóa +thân mật.`,
            waifuId: activeWaifu.id
          });
          setDialogue((prev) => ({
            text: fLine,
            emotion: 'tense',
            label: `Rạn nứt · ${fracBlunder.triggered!.label}`,
            category: 'PLAYER_BLUNDER',
            nonce: prev.nonce + 1
          }));
          const healGoalNow = getClassSoothingHealGoal(activeClsBlunder);
          showToast(
            `Rạn nứt: ${fracBlunder.triggered.label}`,
            `Tạm khóa cộng thân mật. Dỗ ${healGoalNow} câu thiện chí hoặc thắng 0 blunder để gỡ.`,
            'mid'
          );
        }
        progressMapRef.current = { ...progressMapRef.current, [activeWaifu.id]: nextProg };
        setProgressMap((prev) => {
          const next = { ...prev, [activeWaifu.id]: nextProg };
          saveProgress(next);
          return next;
        });
      }

      setFen(fenAfter);
      setLastMove({ from: move.from, to: move.to });
      setHistorySan(newHist);
      setMoveRecords(buildMoveRecordsFromSan(newHist, moveGradesRef.current));
      setEvalWhiteCp(evalAfter);
      setLastAnalysis(analysis);
      setSelectedSquare(null);
      setLegalTargets(new Set());
      setPendingPromotion(null);

      // Update per-move achievement counters
      const evalFromPlayer = playerColor === 'w' ? evalAfter : -evalAfter;
      if (evalFromPlayer < gameMoveFlagsRef.current.minPlayerEvalCp) {
        gameMoveFlagsRef.current.minPlayerEvalCp = evalFromPlayer;
      }
      const isCastleMove = move.flags.includes('k') || move.flags.includes('q');
      const isEnPassantMove = move.flags.includes('e');
      const isPromoMove = Boolean(move.promotion);
      const isUnderPromo = Boolean(move.promotion && move.promotion !== 'q');
      recordAchievement((s) => ({
        ...s,
        totalMovesPlayed: s.totalMovesPlayed + 1,
        totalCaptures: s.totalCaptures + (move.captured ? 1 : 0),
        totalChecks: s.totalChecks + (chess.inCheck() ? 1 : 0),
        castlings: s.castlings + (isCastleMove ? 1 : 0),
        enPassants: s.enPassants + (isEnPassantMove ? 1 : 0),
        promotions: s.promotions + (isPromoMove ? 1 : 0),
        underpromotions: s.underpromotions + (isUnderPromo ? 1 : 0),
        brilliantMoves: s.brilliantMoves + (analysis.grade === 'brilliant' ? 1 : 0),
        greatMoves: s.greatMoves + (analysis.grade === 'great' ? 1 : 0),
        bestMoves: s.bestMoves + (analysis.grade === 'best' ? 1 : 0),
        bookMoves: s.bookMoves + (analysis.grade === 'book' ? 1 : 0),
        fracturedTriggered: s.fracturedTriggered + (firedFractured ? 1 : 0)
      }));

      playMoveAudio(chess, move);

      if (finalizeGameIfOver(chess, activeWaifu, playerColor)) {
        return true;
      }

      // Chance to trigger a mid-game event
      const firedEvent = firedFractured ? false : maybeTriggerMidGameEvent(activeWaifu, newHist.length);

      if (!firedEvent && !firedFractured) {
        const reactionCat = classifyPlayerMove(
          evalBefore,
          evalAfter,
          playerColor,
          Boolean(move.captured),
          chess.inCheck()
        );
        if (reactionCat) {
          speakCategory(activeWaifu, reactionCat);
        }
      }

      scheduleAiMove(
        activeWaifu,
        playerColor,
        gameSessionRef.current,
        firedFractured || firedEvent || Boolean(move.captured) || chess.inCheck()
      );
      return true;
    },
    [
      activeWaifu,
      finalizeGameIfOver,
      gameResult,
      isThinking,
      maybeTriggerMidGameEvent,
      playMoveAudio,
      playerColor,
      pushUndoSnapshot,
      recordAchievement,
      scheduleAiMove,
      speakCategory
    ]
  );

  const attemptMove = useCallback(
    (from: Square, to: Square) => {
      const chess = chessRef.current;
      if (gameResult || isThinking || chess.turn() !== playerColor) return;

      const candidates = chess
        .moves({ square: from, verbose: true })
        .filter((m) => m.to === to);
      if (candidates.length === 0) return;

      const needsPromo = candidates.some((m) => Boolean(m.promotion));
      if (needsPromo) {
        setPendingPromotion({ from, to, color: chess.turn() });
        return;
      }

      commitPlayerMove(from, to);
    },
    [commitPlayerMove, gameResult, isThinking, playerColor]
  );

  const handleSquareClick = useCallback(
    (sq: Square) => {
      const chess = chessRef.current;
      if (gameResult || isThinking || chess.turn() !== playerColor) return;

      if (selectedSquare) {
        if (selectedSquare === sq) {
          setSelectedSquare(null);
          setLegalTargets(new Set());
          return;
        }
        if (legalTargets.has(sq)) {
          attemptMove(selectedSquare, sq);
          return;
        }
      }

      const piece = chess.get(sq);
      if (piece && piece.color === playerColor) {
        const moves = chess.moves({ square: sq, verbose: true });
        setSelectedSquare(sq);
        setLegalTargets(new Set(moves.map((m) => m.to as Square)));
      } else {
        setSelectedSquare(null);
        setLegalTargets(new Set());
      }
    },
    [attemptMove, gameResult, isThinking, legalTargets, playerColor, selectedSquare]
  );

  const handleSquareDrop = useCallback(
    (from: Square, to: Square) => {
      attemptMove(from, to);
    },
    [attemptMove]
  );

  const performSynchronizedUndo = useCallback(() => {
    clearAiTimer();
    gameSessionRef.current += 1;
    setIsThinking(false);
    setPendingPromotion(null);
    setConfirmUndoMsg(null);
    gameMoveFlagsRef.current.usedUndo = true;

    const snap = undoStackRef.current.pop();
    if (snap) {
      const restored = new Chess();
      restored.load(snap.fen);
      chessRef.current = restored;

      // Clear grades for undone plies
      for (const key of Object.keys(moveGradesRef.current)) {
        const idx = Number(key);
        if (idx >= snap.historySan.length) delete moveGradesRef.current[idx];
      }

      setFen(snap.fen);
      setHistorySan(snap.historySan);
      setMoveRecords(snap.moveRecords);
      setMoveReviewEntries((prev) => {
        const next = prev.slice(0, snap.historySan.length);
        moveReviewEntriesRef.current = next;
        return next;
      });
      setLastMove(snap.lastMove);
      setLastAnalysis(snap.lastAnalysis);
      setEvalWhiteCp(snap.evalWhiteCp);
      setMoodState(snap.moodState);
      setActiveEvent(snap.activeEvent);
      setEventCooldownLeft(snap.eventCooldownLeft);
      setSelectedSquare(null);
      setLegalTargets(new Set());
      setGameResult(null);
      setShowGameOverModal(false);
      setBestMoveHint(null);
      bestHintRef.current = null;
    } else {
      // Fallback undo if stack empty (e.g. Black first turn)
      const chess = chessRef.current;
      if (chess.history().length === 0) return;
      chess.undo();
      if (chess.turn() !== playerColor && chess.history().length > 0) chess.undo();
      const newHist = chess.history();
      setFen(chess.fen());
      setHistorySan(newHist);
      setMoveRecords(buildMoveRecordsFromSan(newHist, moveGradesRef.current));
      setMoveReviewEntries((prev) => {
        const next = prev.slice(0, newHist.length);
        moveReviewEntriesRef.current = next;
        return next;
      });
      setLastMove(null);
      setEvalWhiteCp(evaluateBoard(chess));
      setGameResult(null);
      setShowGameOverModal(false);
    }

    setDialogue((prev) => ({
      text: 'Đã hoàn tác đồng bộ thế cờ và hiệu ứng. Đi lại cẩn thận hơn nhé!',
      emotion: 'teasing',
      label: 'Đi lại',
      category: 'PLAYER_BLUNDER',
      nonce: prev.nonce + 1
    }));
  }, [clearAiTimer, playerColor]);

  const handleUndoClick = useCallback(() => {
    if (isThinking) {
      showToast('AI đang suy nghĩ', 'Vui lòng chờ hoặc nhấn Hủy AI trước khi đi lại.', 'mid');
      return;
    }
    if (historySan.length === 0) return;
    if (gameResult) {
      setConfirmUndoMsg(
        'Ván đấu đã kết thúc. Hoàn tác sẽ mở lại bàn cờ (không trừ lại điểm đã thưởng).'
      );
      return;
    }
    if (activeEvent) {
      setConfirmUndoMsg(
        `Đang có hiệu ứng "${activeEvent.event.title}". Đi lại sẽ hoàn tác đồng bộ cả hiệu ứng và tâm lý bot về lượt trước.`
      );
      return;
    }
    performSynchronizedUndo();
  }, [activeEvent, gameResult, historySan.length, isThinking, performSynchronizedUndo, showToast]);

  const handleResign = () => {
    if (gameResult || isThinking) return;
    clearAiTimer();
    gameSessionRef.current += 1;
    const mat = getMaterialDiff(chessRef.current);
    const playerCaps =
      playerColor === 'w' ? mat.capturedByWhite.length : mat.capturedByBlack.length;
    const aiCaps =
      playerColor === 'w' ? mat.capturedByBlack.length : mat.capturedByWhite.length;

    const endRewards = recordOutcome(activeWaifu, 'loss', historySan.length);
    recordAchievement((s) => ({ ...s, resignations: s.resignations + 1 }));
    speakCategory(activeWaifu, 'WIN');
    playGameEndSound('loss', muted);
    setGameResult({
      status: 'resigned',
      winner: playerColor === 'w' ? 'b' : 'w',
      reason: 'Bạn đã xin thua ván đấu.',
      moveCount: historySan.length,
      playerCaptures: playerCaps,
      aiCaptures: aiCaps,
      ...endRewards
    });
    setShowGameOverModal(true);
  };

  const handleSendChat = useCallback(
    (rawText: string, menuItem?: InteractionMenuItem) => {
      const trimmed = rawText.trim();
      if (!trimmed || isThinking) return;

      const activeClass = playerProfileRef.current.playerClass;
      const clsDef = getPlayerClassDef(activeClass);
      const healGoal = getClassSoothingHealGoal(activeClass);
      const resistChance = getClassFracturedResistChance(activeClass);

      const result = analyzePlayerChat(activeWaifu, trimmed, lastChatReplyRef.current);

      // Apply structured menu item overrides if player picked from Lời nói / Hành động menu
      let effectiveMood = result.mood;
      if (menuItem?.moodEffect) {
        const moodTurnsBase =
          menuItem.moodEffect === 'calm' ? 0 : Math.max(1, result.mood.turnsLeft || 2);
        const adjTurns =
          moodTurnsBase > 0
            ? Math.max(1, moodTurnsBase + getClassMoodTurnMod(activeClass, menuItem.moodEffect))
            : 0;
        effectiveMood = getMoodPreset(menuItem.moodEffect, adjTurns);
      } else if (result.mood.turnsLeft > 0) {
        const adjTurns = Math.max(
          1,
          result.mood.turnsLeft + getClassMoodTurnMod(activeClass, result.mood.type)
        );
        effectiveMood = { ...result.mood, turnsLeft: adjTurns };
      }

      if (menuItem?.bluffChanceMod) {
        menuBluffModRef.current = Math.max(
          -0.25,
          Math.min(0.45, menuBluffModRef.current + menuItem.bluffChanceMod)
        );
      }
      if (menuItem?.eventTriggerBoost) {
        menuEventBoostRef.current = Math.max(
          0,
          Math.min(0.35, menuEventBoostRef.current + menuItem.eventTriggerBoost)
        );
      }

      const rawMenuAff =
        typeof menuItem?.affectionDelta === 'number'
          ? menuItem.affectionDelta
          : result.affectionDelta;
      const isTauntOrMindgame = menuItem
        ? menuItem.tone === 'taunt' || menuItem.tone === 'mindgame'
        : result.intent === 'taunt';
      const classChatAdj = applyClassToChatAffection(activeClass, rawMenuAff, isTauntOrMindgame);
      if (classChatAdj.note) {
        showToast(clsDef.badgeLabel, classChatAdj.note, 'mid');
      }

      // Map structured tones cleanly so soothing/intimate/breath heal fractured states
      const intentForFractured = menuItem
        ? menuItem.tone === 'taunt'
          ? 'taunt'
          : menuItem.tone === 'soothe' ||
              menuItem.tone === 'compliment' ||
              menuItem.tone === 'plead' ||
              menuItem.tone === 'intimate' ||
              menuItem.tone === 'breath'
            ? 'compliment'
            : menuItem.kind === 'action'
              ? 'action'
              : result.intent
        : result.intent;

      const curProg = progressMapRef.current[activeWaifu.id] ?? createEmptyProgress();
      const fracEval = evaluateFracturedOnChat(curProg, intentForFractured, {
        healGoal,
        resistChance
      });

      let botReplyText = result.reply;
      let emotionLabel =
        effectiveMood.turnsLeft > 0
          ? `${effectiveMood.label} (${effectiveMood.turnsLeft})`
          : effectiveMood.label;

      if (fracEval.triggered) {
        botReplyText = pickFracturedLine(activeWaifu, fracEval.triggered.type, lastChatReplyRef.current);
        emotionLabel = `Rạn nứt · ${fracEval.triggered.label}`;
      } else if (fracEval.resisted) {
        showToast(`${clsDef.badgeLabel}: Giữ bình tĩnh`, 'Đã kháng trạng thái Dỗi / Rạn nứt!', 'mid');
      } else if (fracEval.healed) {
        emotionLabel = 'Đã nguôi giận';
      } else if (fracEval.nextProgress.fracturedState && classChatAdj.delta > 0) {
        const f = fracEval.nextProgress.fracturedState;
        emotionLabel = `${f.label} · Dỗ ${f.healProgress}/${healGoal}`;
      }

      lastChatReplyRef.current = botReplyText;

      const stillFractured = fracEval.nextProgress.fracturedState ?? null;
      const effectiveAffDelta =
        stillFractured && classChatAdj.delta > 0 ? 0 : classChatAdj.delta;

      const now = Date.now();
      const uid = Math.random().toString(36).slice(2, 7);
      const newMessages: ChatMessage[] = [
        {
          id: `cp-${now}-${uid}`,
          sender: 'player',
          text: trimmed,
          intent: intentForFractured,
          isAction: menuItem ? menuItem.kind === 'action' : result.isAction,
          timestamp: now
        },
        {
          id: `cb-${now + 1}-${uid}`,
          sender: 'bot',
          text: botReplyText,
          intent: intentForFractured,
          moodLabel: emotionLabel,
          timestamp: now + 1
        }
      ];

      if (fracEval.triggered) {
        newMessages.push({
          id: `ce-${now + 2}-${uid}`,
          sender: 'event',
          text: `Quan hệ rạn nứt: ${fracEval.triggered.label} (${fracEval.triggered.reason}). Tạm khóa cộng thân mật — dỗ ${healGoal} câu thiện chí hoặc thắng sạch 0 blunder để gỡ.`,
          timestamp: now + 2
        });
        showToast(
          `Rạn nứt: ${fracEval.triggered.label}`,
          'Tạm khóa cộng thân mật cho tới khi làm lành!',
          'mid'
        );
      } else if (fracEval.healed) {
        newMessages.push({
          id: `ce-${now + 2}-${uid}`,
          sender: 'event',
          text: `Đã hóa giải trạng thái “${fracEval.healed.label}” — điểm thân mật đã mở khóa trở lại!`,
          timestamp: now + 2
        });
        showToast(
          `Đã hóa giải “${fracEval.healed.label}”`,
          'Mối quan hệ đã ấm trở lại!',
          'milestone'
        );
      } else if (stillFractured && classChatAdj.delta > 0) {
        newMessages.push({
          id: `ce-${now + 2}-${uid}`,
          sender: 'event',
          text: `Đang “${stillFractured.label}” nên tạm khóa +${classChatAdj.delta} thân mật (tiến độ dỗ: ${stillFractured.healProgress}/${healGoal}).`,
          timestamp: now + 2
        });
      }

      setChatMessages((prev) => [...prev, ...newMessages]);

      setMoodState(effectiveMood);
      moodRef.current = effectiveMood;

      const { nextProgress, newlyUnlocked } = applyAffectionGain(
        activeWaifu,
        fracEval.nextProgress,
        effectiveAffDelta
      );
      let updated = nextProgress;

      if (fracEval.triggered) {
        updated = appendEventLog(updated, {
          kind: 'fractured',
          title: `Quan hệ rạn nứt: ${fracEval.triggered.label}`,
          detail: `${fracEval.triggered.reason} · Tạm khóa +thân mật.`,
          waifuId: activeWaifu.id
        });
      } else if (fracEval.healed) {
        updated = appendEventLog(updated, {
          kind: 'fractured',
          title: `Hóa giải trạng thái “${fracEval.healed.label}”`,
          detail: 'Lời nói chân thành đã làm dịu bầu không khí.',
          waifuId: activeWaifu.id
        });
      } else if (result.mood.turnsLeft > 0) {
        updated = appendEventLog(updated, {
          kind: 'mood',
          title: `Tâm lý đổi sang ${result.mood.label}`,
          detail: `Hiệu lực ${result.mood.turnsLeft} lượt · ${effectiveAffDelta >= 0 ? '+' : ''}${effectiveAffDelta} Thân mật`,
          waifuId: activeWaifu.id
        });
      }

      for (const ms of newlyUnlocked) {
        updated = appendEventLog(updated, {
          kind: 'milestone',
          title: `Mở khóa Mốc ${ms.level}: ${ms.name}`,
          detail: ms.description || ms.greeting,
          waifuId: activeWaifu.id
        });
        showToast(`Mở khóa Mốc ${ms.level}: ${ms.name}`, ms.description, 'milestone');
      }

      progressMapRef.current = { ...progressMapRef.current, [activeWaifu.id]: updated };
      setProgressMap((prev) => {
        const next = { ...prev, [activeWaifu.id]: updated };
        saveProgress(next);
        return next;
      });

      const relChat = syncRelationshipAchievementStats(progressMapRef.current);
      recordAchievement((s) => ({
        ...s,
        chatMessages: s.chatMessages + 1,
        tauntsSent: s.tauntsSent + (result.intent === 'taunt' ? 1 : 0),
        pleadsSent: s.pleadsSent + (result.intent === 'plead' ? 1 : 0),
        complimentsSent: s.complimentsSent + (result.intent === 'compliment' ? 1 : 0),
        actionsSent: s.actionsSent + (result.isAction ? 1 : 0),
        moodChangesTriggered: s.moodChangesTriggered + (result.mood.turnsLeft > 0 ? 1 : 0),
        fracturedTriggered: s.fracturedTriggered + (fracEval.triggered ? 1 : 0),
        fracturedHealed: s.fracturedHealed + (fracEval.healed ? 1 : 0),
        maxAffectionReached: Math.max(s.maxAffectionReached, relChat.maxAff),
        maxLevelReached: Math.max(s.maxLevelReached, relChat.maxLvl),
        unlockedMilestonesTotal: Math.max(s.unlockedMilestonesTotal, relChat.totalMilestones)
      }));

      speakCustom(botReplyText, 'CHAT', emotionLabel);
    },
    [activeWaifu, isThinking, recordAchievement, showToast, speakCustom, syncRelationshipAchievementStats]
  );

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      saveMuted(next);
      return next;
    });
  };

  const handleToggleAnalysis = () => {
    setAnalysisEnabled((prev) => {
      const next = !prev;
      if (next) gameMoveFlagsRef.current.usedAnalysis = true;
      saveAnalysisEnabled(next);
      return next;
    });
  };

  const handleChangeAnalysisDepth = (depth: number) => {
    const clamped = Math.max(1, Math.min(3, Math.round(depth)));
    setAnalysisDepth(clamped);
    saveAnalysisDepth(clamped);
  };

  const handleToggleHint = () => {
    setHintEnabled((prev) => {
      const next = !prev;
      if (next) gameMoveFlagsRef.current.usedHint = true;
      saveHintEnabled(next);
      return next;
    });
  };

  const handleDifficultyChange = (next: ConquestDifficulty) => {
    setDifficulty(next);
    saveDifficulty(next);
  };

  const handleChangeAiPaceMode = (next: AiPaceMode) => {
    setAiPaceMode(next);
    saveAiPaceMode(next);
  };

  const handleResetAffection = (waifuId: string, clearUnlocksAndLogs: boolean) => {
    if (isThinking) {
      showToast('AI đang suy nghĩ', 'Hãy hủy AI trước khi reset tình cảm.', 'mid');
      return;
    }
    setProgressMap((prev) => {
      const cur = prev[waifuId] ?? createEmptyProgress();
      const updated: WaifuProgress = clearUnlocksAndLogs
        ? {
            affection: 0,
            unlockedLevels: [1],
            unlockedEvents: [],
            eventLog: [],
            lockedRouteLevel: cur.lockedRouteLevel ?? null,
            fracturedState: null,
            tauntStreak: 0,
            blunderStreak: 0
          }
        : {
            ...cur,
            affection: 0,
            unlockedLevels: [1],
            fracturedState: null,
            tauntStreak: 0,
            blunderStreak: 0
          };
      const next = { ...prev, [waifuId]: updated };
      progressMapRef.current = next;
      saveProgress(next);
      return next;
    });
    recordAchievement((s) => ({ ...s, affectionResets: s.affectionResets + 1 }));
    showToast(
      'Đã reset tình cảm',
      clearUnlocksAndLogs
        ? 'Điểm thân mật về 0, xóa rạn nứt và dọn sạch cờ mở khóa/nhật ký cũ.'
        : 'Điểm thân mật đã đưa về 0 và gỡ trạng thái rạn nứt.',
      'mid'
    );
  };

  const handleSetLockedRoute = (waifuId: string, level: number | null) => {
    setProgressMap((prev) => {
      const cur = prev[waifuId] ?? createEmptyProgress();
      const next = {
        ...prev,
        [waifuId]: { ...cur, lockedRouteLevel: level }
      };
      saveProgress(next);
      return next;
    });
    if (level !== null) {
      recordAchievement((s) => ({ ...s, lockedRouteUsed: s.lockedRouteUsed + 1 }));
    }
  };

  const handleCleanupOrphanMedia = async () => {
    const refs = new Set<string>();
    for (const w of waifus) {
      for (const ref of collectWaifuMediaRefs(w)) {
        if (isIdbRef(ref)) refs.add(ref);
      }
    }
    const collectSkinRefs = (s: BoardSkinConfig) => {
      if (isIdbRef(s.boardImage)) refs.add(s.boardImage);
      if (isIdbRef(s.boardBorderImage)) refs.add(s.boardBorderImage);
      if (isIdbRef(s.frameBgImage)) refs.add(s.frameBgImage);
      if (isIdbRef(s.lightSquareImage)) refs.add(s.lightSquareImage);
      if (isIdbRef(s.darkSquareImage)) refs.add(s.darkSquareImage);
      for (const r of Object.values(s.customPieces)) {
        if (isIdbRef(r)) refs.add(r);
      }
    };
    collectSkinRefs(skin);
    if (isIdbRef(pageBg.image)) refs.add(pageBg.image);
    for (const sp of skinPresets) collectSkinRefs(sp.skin);
    for (const sqp of squarePresets) {
      if (isIdbRef(sqp.config.lightSquareImage)) refs.add(sqp.config.lightSquareImage);
      if (isIdbRef(sqp.config.darkSquareImage)) refs.add(sqp.config.darkSquareImage);
    }
    for (const pp of piecePresets) {
      for (const r of Object.values(pp.customPieces ?? {})) {
        if (isIdbRef(r)) refs.add(r);
      }
    }
    for (const b of Object.values(borderByWaifu)) {
      if (isIdbRef(b.frameImage)) refs.add(b.frameImage);
    }
    if (isIdbRef(playerProfile.avatar)) refs.add(playerProfile.avatar);
    for (const bp of borderPresets) {
      if (isIdbRef(bp.config.frameImage)) refs.add(bp.config.frameImage);
    }
    return cleanupOrphanMedia(refs);
  };

  // Desktop keyboard shortcuts: Ctrl+Z / Cmd+Z (safe undo), Esc (close top modal)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (confirmUndoMsg) {
          setConfirmUndoMsg(null);
        } else if (pendingPromotion) {
          setPendingPromotion(null);
        } else if (editorTarget.open) {
          setEditorTarget({ open: false, waifu: null });
        } else if (showGameReview) {
          setShowGameReview(false);
        } else if (showBorderModal) {
          setShowBorderModal(false);
        } else if (showSkinModal) {
          setShowSkinModal(false);
        } else if (showRoster) {
          setShowRoster(false);
        } else if (showSetupModal) {
          setShowSetupModal(false);
        } else if (showGameOverModal) {
          setShowGameOverModal(false);
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !inInput) {
        e.preventDefault();
        handleUndoClick();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    confirmUndoMsg,
    editorTarget.open,
    handleUndoClick,
    pendingPromotion,
    showBorderModal,
    showGameOverModal,
    showGameReview,
    showRoster,
    showSetupModal,
    showSkinModal
  ]);

  const handleStartFromSetup = (
    waifuId: string,
    side: SidePreference,
    diff: ConquestDifficulty
  ) => {
    const target = waifus.find((w) => w.id === waifuId) ?? activeWaifu;
    setActiveWaifuId(target.id);
    saveActiveWaifuId(target.id);
    setSidePreference(side);
    handleDifficultyChange(diff);
    setShowSetupModal(false);
    setViewMode('game');
    startNewGame(target, side);
  };

  const handleRematch = useCallback(
    (mode: RematchMode) => {
      const nextColor = resolveRematchSide(mode, playerColor);
      setSidePreference(nextColor);
      setShowGameOverModal(false);
      recordAchievement((s) => ({
        ...s,
        rematchesPlayed: s.rematchesPlayed + 1,
        swapRematches: s.swapRematches + (mode === 'swap' ? 1 : 0),
        yieldRematches: s.yieldRematches + (mode === 'yield' ? 1 : 0)
      }));
      startNewGame(activeWaifu, nextColor, {
        mode,
        lastOutcome: lastMatchOutcomeRef.current
      });
    },
    [activeWaifu, playerColor, recordAchievement, startNewGame]
  );

  const handleApplyBorder = (next: AvatarBorderConfig) => {
    const targetId = borderTargetWaifuId ?? activeWaifu.id;
    setBorderByWaifu((prev) => {
      const updated = { ...prev, [targetId]: next };
      saveBorderByWaifu(updated).catch(() => {});
      return updated;
    });
    recordAchievement((s) => ({ ...s, bordersCustomized: s.bordersCustomized + 1 }));
  };

  const handleSaveBorderPreset = (name: string, cfg: AvatarBorderConfig) => {
    setBorderPresets((prev) => {
      const next: SavedBorderPreset[] = [
        { id: `bp-${Date.now()}`, name, config: cfg, createdAt: Date.now() },
        ...prev
      ];
      saveBorderPresets(next).catch(() => {});
      return next;
    });
  };

  const handleDeleteBorderPreset = (id: string) => {
    setBorderPresets((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveBorderPresets(next).catch(() => {});
      return next;
    });
  };

  const handleSkinChange = (next: BoardSkinConfig) => {
    const res = saveSkin(next);
    if (res.ok) {
      const pieceChanged = next.piecePreset !== skin.piecePreset;
      setSkin(next);
      recordAchievement((s) => ({
        ...s,
        skinsChanged: s.skinsChanged + 1,
        piecePresetsUsed: s.piecePresetsUsed + (pieceChanged ? 1 : 0)
      }));
    }
    return res;
  };

  const handlePageBgChange = (next: PageBgConfig) => {
    const res = savePageBg(next);
    if (res.ok) {
      const uploadedNew = Boolean(next.image && next.image !== pageBg.image);
      setPageBg(next);
      if (uploadedNew) {
        recordAchievement((s) => ({ ...s, wallpapersUploaded: s.wallpapersUploaded + 1 }));
      }
    }
    return res;
  };

  const handleQuickPageBgPreset = (presetId: string) => {
    const match = PAGE_BG_PRESETS.find((p) => p.id === presetId);
    if (!match) return;
    handlePageBgChange({
      ...pageBg,
      presetId: match.id,
      color: match.color,
      gradient: match.gradient,
      overlayTone: match.overlayTone,
      overlayOpacity: match.overlayOpacity,
      image: '',
      autoByWaifu: false,
      lockedManual: true
    });
  };

  const handleSaveProfile = (next: PlayerProfile) => {
    setPlayerProfile(next);
    playerProfileRef.current = next;
    savePlayerProfile(next).catch(() => {});
    recordAchievement((s) => ({ ...s, profileEdited: s.profileEdited + 1 }));
    showToast('Đã lưu hồ sơ', `${next.name} · ${getPlayerClassDef(next.playerClass).badgeLabel}`, 'mid');
  };

  const handleMarkMenuSeen = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      const wId = activeWaifu.id;
      setProgressMap((prev) => {
        const cur = prev[wId] ?? createEmptyProgress();
        const existing = new Set(cur.seenUnlockedMenuIds ?? []);
        let changed = false;
        for (const id of ids) {
          if (!existing.has(id)) {
            existing.add(id);
            changed = true;
          }
        }
        if (!changed) return prev;
        const next: Record<string, WaifuProgress> = {
          ...prev,
          [wId]: { ...cur, seenUnlockedMenuIds: Array.from(existing) }
        };
        progressMapRef.current = next;
        saveProgress(next);
        return next;
      });
    },
    [activeWaifu.id]
  );

  const handleSaveWaifuFromDetail = (saved: WaifuCharacter) => {
    setWaifus((prev) => {
      const next = prev.map((w) => (w.id === saved.id ? saved : w));
      saveWaifus(next);
      return next;
    });
    showToast('Đã lưu nhân vật', saved.name, 'mid');
  };

  const handleApplySkinTheme = (w: WaifuCharacter, skinCfg: WaifuSkinConfig) => {
    let changedTheme = false;
    if (skinCfg.recommendedPageBgPreset) {
      const matchBg = PAGE_BG_PRESETS.find((p) => p.id === skinCfg.recommendedPageBgPreset);
      if (matchBg) {
        handleQuickPageBgPreset(matchBg.id);
        changedTheme = true;
      }
    }
    const nextSkin: BoardSkinConfig = { ...skin };
    if (skinCfg.recommendedBoardPreset) {
      const matchBoard = BOARD_SKIN_PRESETS.find((p) => p.id === skinCfg.recommendedBoardPreset);
      if (matchBoard) {
        nextSkin.lightSquare = matchBoard.lightSquare;
        nextSkin.darkSquare = matchBoard.darkSquare;
        nextSkin.squareTexture = matchBoard.squareTexture;
        nextSkin.squareOpacity = matchBoard.squareOpacity;
        nextSkin.squareRadius = matchBoard.squareRadius;
        nextSkin.squareGap = matchBoard.squareGap;
        changedTheme = true;
      }
    }
    if (skinCfg.recommendedPiecePreset) {
      nextSkin.piecePreset = skinCfg.recommendedPiecePreset;
      changedTheme = true;
    }
    if (changedTheme) {
      handleSkinChange(nextSkin);
      showToast(`Đã áp dụng chủ đề skin`, `${w.name} · ${skinCfg.name}`, 'milestone');
    } else {
      showToast('Đã kích hoạt skin', `${skinCfg.name} (chưa gán preset bàn/nền riêng)`, 'mid');
    }
  };

  const handleMediaPut = (ref: string, dataUrl: string) => {
    setMediaMap((prev) => ({ ...prev, [ref]: dataUrl }));
  };

  const handleOpenReview = () => {
    setShowGameReview(true);
    recordAchievement((s) => ({ ...s, reviewsOpened: s.reviewsOpened + 1 }));
  };

  const handleSaveSkinPreset = (name: string, cfg: BoardSkinConfig) => {
    setSkinPresets((prev) => {
      const next: SavedSkinPreset[] = [
        { id: `sp-${Date.now()}`, name, skin: cfg, createdAt: Date.now() },
        ...prev
      ];
      saveSkinPresets(next).catch(() => {});
      return next;
    });
  };

  const handleDeleteSkinPreset = (id: string) => {
    setSkinPresets((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveSkinPresets(next).catch(() => {});
      return next;
    });
  };

  const handleSaveSquarePreset = (name: string, cfg: Partial<BoardSkinConfig>) => {
    setSquarePresets((prev) => {
      const next: SavedSquarePreset[] = [
        { id: `sqp-${Date.now()}`, name, config: cfg, createdAt: Date.now() },
        ...prev
      ];
      saveSquarePresets(next).catch(() => {});
      return next;
    });
  };

  const handleDeleteSquarePreset = (id: string) => {
    setSquarePresets((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveSquarePresets(next).catch(() => {});
      return next;
    });
  };

  const handleSavePiecePreset = (
    name: string,
    piecePreset: PiecePresetId,
    customPieces: Partial<Record<PieceCode, string>>
  ) => {
    setPiecePresets((prev) => {
      const next: SavedPiecePreset[] = [
        { id: `pp-${Date.now()}`, name, piecePreset, customPieces, createdAt: Date.now() },
        ...prev
      ];
      savePiecePresets(next).catch(() => {});
      return next;
    });
  };

  const handleRenamePiecePreset = (id: string, name: string) => {
    setPiecePresets((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, name } : p));
      savePiecePresets(next).catch(() => {});
      return next;
    });
  };

  const handleDeletePiecePreset = (id: string) => {
    setPiecePresets((prev) => {
      const next = prev.filter((p) => p.id !== id);
      savePiecePresets(next).catch(() => {});
      return next;
    });
  };

  const handleImportBackup = async (rawJson: string) => {
    const res = await restoreFullBackupJson(rawJson);
    if (!res.ok || !res.waifus) {
      return { ok: false, message: res.error ?? 'Khôi phục thất bại.' };
    }
    setWaifus(res.waifus);
    setActiveWaifuId(res.activeWaifuId ?? res.waifus[0].id);
    if (res.stats) setStatsMap(res.stats);
    if (res.sessionStats) setSessionStatsMap(res.sessionStats);
    if (res.progress) setProgressMap(res.progress);
    if (res.skin) setSkin(res.skin);
    if (res.pageBg) setPageBg(res.pageBg);
    if (res.borderByWaifu) setBorderByWaifu(res.borderByWaifu);
    if (res.borderPresets) setBorderPresets(res.borderPresets);
    if (res.skinPresets) setSkinPresets(res.skinPresets);
    if (res.squarePresets) setSquarePresets(res.squarePresets);
    if (res.piecePresets) setPiecePresets(res.piecePresets);
    if (res.playerProfile) setPlayerProfile(res.playerProfile);
    if (res.achievements) {
      setAchievementState(res.achievements);
      achStateRef.current = res.achievements;
    }
    if (res.settings) {
      setMuted(res.settings.muted);
      setAnalysisEnabled(res.settings.analysisEnabled);
      setHintEnabled(res.settings.hintEnabled);
      setDifficulty(res.settings.difficulty);
      if (typeof res.settings.analysisDepth === 'number') {
        setAnalysisDepth(res.settings.analysisDepth);
      }
      if (res.settings.aiPaceMode) {
        setAiPaceMode(res.settings.aiPaceMode);
      }
    }
    const target =
      res.waifus.find((w) => w.id === res.activeWaifuId) ?? res.waifus[0];
    startNewGame(target, sidePreference);
    return {
      ok: true,
      message: `Đã khôi phục ${res.waifus.length} nhân vật, ${res.borderPresets?.length ?? 0} viền, ${res.skinPresets?.length ?? 0} skin, ${res.squarePresets?.length ?? 0} ô cờ, ${res.piecePresets?.length ?? 0} bộ quân, hồ sơ/thành tựu và ${res.mediaCount ?? 0} tệp ảnh/GIF.`
    };
  };

  const handleSelectWaifu = (id: string) => {
    const target = waifus.find((w) => w.id === id);
    if (!target) return;
    setActiveWaifuId(id);
    saveActiveWaifuId(id);
    setShowRoster(false);
    setViewMode('game');
    startNewGame(target, sidePreference);
  };

  const handleImportWaifu = (newWaifu: WaifuCharacter) => {
    setWaifus((prev) => {
      const next = [...prev, newWaifu];
      saveWaifus(next);
      return next;
    });
    recordAchievement((s) => ({ ...s, txtImported: s.txtImported + 1 }));
  };

  const handleImportTxtFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result ?? '');
      const draft = parseWaifuTxt(raw);
      const v = validateWaifuDraft(draft);
      if (!v.valid || !draft.name.trim()) {
        showToast('Nhập .txt thất bại', v.errors[0] ?? 'Thiếu tên nhân vật.', 'mid');
        return;
      }
      const created: WaifuCharacter = {
        ...draft,
        id: `waifu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        avatar: ''
      };
      handleImportWaifu(created);
      showToast('Đã nhập nhân vật', created.name, 'mid');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleExportWaifuTxt = (w: WaifuCharacter) => {
    const content = formatWaifuTxt(w);
    const slug = w.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'waifu';
    downloadTextFile(`${slug}.txt`, content);
    showToast('Đã xuất .txt', w.name, 'mid');
  };

  const handleDownloadSampleTxt = () => {
    downloadTextFile('mau-waifu-co-vua.txt', SAMPLE_WAIFU_TXT);
    showToast('Đã tải mẫu .txt', 'mau-waifu-co-vua.txt', 'mid');
  };

  const handleSaveEditorWaifu = (saved: WaifuCharacter, isNew: boolean) => {
    setWaifus((prev) => {
      const next = isNew
        ? [...prev, saved]
        : prev.map((w) => (w.id === saved.id ? saved : w));
      saveWaifus(next);
      return next;
    });
    if (isNew) {
      recordAchievement((s) => ({ ...s, customWaifusCreated: s.customWaifusCreated + 1 }));
    }
    setEditorTarget({ open: false, waifu: null });
    if (isNew || saved.id === activeWaifuId) {
      setActiveWaifuId(saved.id);
      saveActiveWaifuId(saved.id);
      setShowRoster(false);
      if (viewMode === 'game') {
        startNewGame(saved, sidePreference);
      }
    }
  };

  const handleDeleteWaifu = (id: string) => {
    if (waifus.length <= 1) return;
    const nextList = waifus.filter((w) => w.id !== id);
    setWaifus(nextList);
    saveWaifus(nextList);
    if (activeWaifuId === id) {
      const fallback = nextList[0];
      setActiveWaifuId(fallback.id);
      saveActiveWaifuId(fallback.id);
      startNewGame(fallback, sidePreference);
    }
  };

  const material = useMemo(() => {
    void fen;
    return getMaterialDiff(chessRef.current);
  }, [fen]);

  const canUndo = historySan.length > 0 && !isThinking;
  const boardDisabled = Boolean(gameResult) || isThinking;
  const topSideColor: PieceColor = flipped ? 'w' : 'b';
  const bottomSideColor: PieceColor = flipped ? 'b' : 'w';
  const topIsPlayer = topSideColor === playerColor;
  const bottomIsPlayer = bottomSideColor === playerColor;
  const topCapturedColor: PieceColor = topSideColor === 'b' ? 'w' : 'b';
  const bottomCapturedColor: PieceColor = bottomSideColor === 'w' ? 'b' : 'w';
  const topCapturedPieces =
    topCapturedColor === 'w' ? material.capturedByBlack : material.capturedByWhite;
  const bottomCapturedPieces =
    bottomCapturedColor === 'w' ? material.capturedByBlack : material.capturedByWhite;
  const topAdvantage =
    topCapturedColor === 'w'
      ? Math.max(0, -material.whiteAdvantage)
      : Math.max(0, material.whiteAdvantage);
  const bottomAdvantage =
    bottomCapturedColor === 'w'
      ? Math.max(0, -material.whiteAdvantage)
      : Math.max(0, material.whiteAdvantage);

  const activeVisuals = useMemo(() => resolveWaifuVisuals(activeWaifu), [activeWaifu]);
  const activeAvatarUrl = resolveMediaUrl(activeVisuals.avatarRef);
  const gameOverCgUrl = resolveMediaUrl(gameResult?.endEventCg);
  const activeClassBadge = getPlayerClassDef(playerProfile.playerClass).badgeLabel;
  const activeRelLevel =
    activeProgress.lockedRouteLevel ??
    getRelationshipStatus(activeWaifu, activeProgress.affection).current.level;

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden bg-transparent">
      {/* Independent Full-Screen Page Backdrop Layer (z-index 0, unobstructed by transparent html/body/#root) */}
      <div
        id="page-bg-layer"
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden transition-colors duration-200"
        style={{
          zIndex: 0,
          backgroundColor: effectivePageBg.color,
          backgroundImage: effectivePageBg.gradient || 'none'
        }}
      >
        {resolvedPageBgImage && (
          <img
            id="page-bg-img"
            src={resolvedPageBgImage}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              opacity: effectivePageBg.opacity,
              filter: effectivePageBg.blur > 0 ? `blur(${effectivePageBg.blur}px)` : 'none',
              transform: effectivePageBg.blur > 0 ? 'scale(1.06)' : 'none'
            }}
          />
        )}
      </div>

      {/* Independent Tint Overlay Layer (z-index 1 — always active for both preset colors and wallpapers) */}
      <div
        id="page-bg-overlay"
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none transition-colors duration-150"
        style={{
          zIndex: 1,
          backgroundColor:
            effectivePageBg.overlayTone === 'light'
              ? `rgba(241, 245, 249, ${effectivePageBg.overlayOpacity})`
              : `rgba(6, 8, 15, ${effectivePageBg.overlayOpacity})`
        }}
      />

      {/* Optional GIF-safe outer frame / arena background (above backdrop, behind UI) */}
      {resolvedSkin.frameBgImage && (
        <img
          src={resolvedSkin.frameBgImage}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="fixed inset-0 w-full h-full object-cover pointer-events-none"
          style={{ zIndex: 1, opacity: resolvedSkin.frameBgOpacity ?? 0.3 }}
        />
      )}

      {/* Compact Editorial Top Bar (z-index 2) — Game Mode only */}
      {viewMode === 'game' && (
        <header className="relative z-[2] w-full max-w-[1280px] mx-auto px-3 sm:px-5 py-2.5 border-b border-[#ebe4d6]/12 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('lobby')}
              title="Về Lobby"
              aria-label="Về Lobby"
              data-testid="btn-back-lobby"
              className="ed-btn py-1.5 px-2 text-[11px] sm:text-xs shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#c8a96e]" />
              <span className="hidden sm:inline">Về Lobby</span>
            </button>
            <h1 className="font-display text-[15px] sm:text-lg font-semibold tracking-tight text-[#ede8de] whitespace-nowrap truncate">
              Cờ Vua Waifu
            </h1>
            <span className="hidden md:inline font-mono text-[11px] tabular-nums text-[#9a958b] whitespace-nowrap truncate">
              {playerColor === 'w' ? 'Trắng' : 'Đen'} · {getDifficultyConfig(difficulty).label} · {historySan.length} nước
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowSetupModal(true)}
              title="Ván mới / Setup"
              aria-label="Ván mới / Setup"
              className="ed-btn-primary py-1.5 px-2 sm:px-2.5 text-[11px] sm:text-xs shrink-0"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Setup</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBorderTargetWaifuId(activeWaifu.id);
                setShowBorderModal(true);
              }}
              title="Đổi viền Avatar"
              aria-label="Đổi viền Avatar"
              className="ed-btn py-1.5 px-1.5 sm:px-2.5 text-[11px] sm:text-xs shrink-0"
            >
              <Frame className="w-3.5 h-3.5 text-[#c8a96e]" />
              <span className="hidden sm:inline">Viền</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSkinInitialTab(undefined);
                setShowSkinModal(true);
              }}
              title="Giao diện / Skin & Sao lưu JSON"
              aria-label="Giao diện / Skin"
              className="ed-btn py-1.5 px-1.5 sm:px-2.5 text-[11px] sm:text-xs shrink-0"
            >
              <Palette className="w-3.5 h-3.5 text-[#c8a96e]" />
              <span>Skin</span>
            </button>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              title="Xoay bàn cờ"
              aria-label="Xoay bàn cờ"
              className="ed-btn py-1.5 px-2 sm:px-2.5 text-[11px] sm:text-xs shrink-0"
            >
              Lật
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="ed-btn p-1.5 shrink-0"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#9a958b]" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </button>
          </div>
        </header>
      )}

      {/* Slim 1-line Bottom-Corner Toast (2px left accent rule) */}
      {eventToast && (
        <div
          role="status"
          className={`ed-toast fixed bottom-4 left-4 z-40 ${
            eventToast.tone === 'milestone' ? '' : ''
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-[#c8a96e] shrink-0" />
          <span className="truncate text-[12px]">
            <strong className="font-semibold text-[#ede8de]">{eventToast.title}</strong>
            {eventToast.detail ? (
              <span className="text-[#9a958b]"> · {eventToast.detail}</span>
            ) : null}
          </span>
          <button
            type="button"
            onClick={() => setEventToast(null)}
            aria-label="Đóng thông báo sự kiện"
            className="text-[#9a958b] hover:text-[#ede8de] cursor-pointer p-0.5 shrink-0"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Start Menu / Lobby (default view, z-index 2, shares #page-bg-layer) */}
      {viewMode === 'lobby' ? (
        <LobbyScreen
          waifus={waifus}
          activeWaifuId={activeWaifu.id}
          sidePreference={sidePreference}
          difficulty={difficulty}
          statsMap={statsMap}
          progressMap={progressMap}
          mediaMap={mediaMap}
          borderByWaifu={borderByWaifu}
          playerProfile={playerProfile}
          achievementState={achievementState}
          pageBg={effectivePageBg}
          onEnterBoard={(wId, side, diff) => {
            handleStartFromSetup(wId, side, diff);
          }}
          onSaveProfile={handleSaveProfile}
          onOpenPageBgEditor={() => {
            setSkinInitialTab('page');
            setShowSkinModal(true);
          }}
          onQuickPageBgPreset={handleQuickPageBgPreset}
          onSelectWaifuForPlay={(wId) => {
            setActiveWaifuId(wId);
            saveActiveWaifuId(wId);
          }}
          onCreateWaifu={() => setEditorTarget({ open: true, waifu: null })}
          onEditWaifu={(w) => setEditorTarget({ open: true, waifu: w })}
          onOpenCharacterDetail={(w) => {
            setDetailWaifuId(w.id);
            setViewMode('character');
          }}
          onOpenWaifuBorder={(w) => {
            setBorderTargetWaifuId(w.id);
            setShowBorderModal(true);
          }}
          onImportTxt={handleImportTxtFile}
          onExportTxt={handleExportWaifuTxt}
          onDownloadSampleTxt={handleDownloadSampleTxt}
          onResetWaifuAffection={(wId) => handleResetAffection(wId, false)}
          onDeleteWaifu={handleDeleteWaifu}
        />
      ) : viewMode === 'character' ? (() => {
        const detailWaifu =
          (detailWaifuId && waifus.find((w) => w.id === detailWaifuId)) || activeWaifu;
        const detailProgress = progressMap[detailWaifu.id] ?? createEmptyProgress();
        const detailBorder =
          borderByWaifu[detailWaifu.id] ?? getBorderPresetForElo(detailWaifu.elo).config;
        return (
          <CharacterDetailView
            waifu={detailWaifu}
            progress={detailProgress}
            mediaMap={mediaMap}
            borderConfig={detailBorder}
            onBack={() => setViewMode('lobby')}
            onSaveWaifu={handleSaveWaifuFromDetail}
            onPlayNow={(wId) => {
              handleStartFromSetup(wId, sidePreference, difficulty);
            }}
            onResetAffection={(wId) => handleResetAffection(wId, false)}
            onApplySkinTheme={handleApplySkinTheme}
            onMediaPut={handleMediaPut}
          />
        );
      })() : (
      /* Main Game Arena (z-index 2, transparent so #page-bg-layer shows behind) */
      <main className="relative z-[2] flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-5 pb-4 pt-1 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5 items-start bg-transparent">
        {/* Mobile Compact Waifu Header + Dialogue (pinned tightly above board) */}
        <div className="lg:hidden">
          <WaifuHeaderMobile
            waifu={activeWaifu}
            avatarUrl={activeAvatarUrl}
            borderConfig={resolvedActiveBorder}
            dialogue={dialogue}
            isThinking={isThinking}
            thinkingLabel={thinkingLabel}
            stats={activeStats}
            progress={activeProgress}
            moodState={moodState}
            activeEvent={activeEvent}
            onOpenBorder={() => setShowBorderModal(true)}
          />
        </div>

        {/* Left Column: Eval Bar + Strictly Square Chessboard (max-h 78vh on PC) */}
        <section className="lg:col-span-7 flex flex-col items-center justify-center" aria-label="Khu vực bàn cờ">
          <div className="w-full max-w-[min(100%,calc(78vh+42px))] mx-auto flex flex-col gap-1.5">
            <div className="lg:hidden">
              <EvalBar evalWhiteCp={evalWhiteCp} orientation="horizontal" flipped={flipped} />
            </div>

            {/* Top Player Strip */}
            <div className="flex items-center justify-between px-0.5 min-h-[20px]">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="font-medium text-slate-200">
                  {topIsPlayer
                    ? `${playerProfile.name || 'Bạn'} · ${activeClassBadge}`
                    : activeWaifu.name}
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {topSideColor === 'w' ? 'Trắng' : 'Đen'}
                </span>
              </div>
              <CapturedStrip
                capturedPieces={topCapturedPieces}
                capturedColor={topCapturedColor}
                advantage={topAdvantage}
                piecePreset={resolvedSkin.piecePreset}
                customPieces={resolvedSkin.customPieces}
              />
            </div>

            {/* Eval Bar + Square Board */}
            <div className="flex items-stretch justify-center gap-2.5 sm:gap-3 w-full">
              <div className="hidden lg:flex">
                <EvalBar evalWhiteCp={evalWhiteCp} orientation="vertical" flipped={flipped} />
              </div>

              <div className="flex-1 min-w-0 flex justify-center">
                <div className="w-full max-w-[78vh] aspect-square">
                  <ChessBoard
                    chess={chessRef.current}
                    fen={fen}
                    selectedSquare={selectedSquare}
                    legalTargets={legalTargets}
                    lastMove={lastMove}
                    bestMoveHint={bestMoveHint}
                    showHintArrow={hintEnabled && !isThinking && !gameResult}
                    skin={resolvedSkin}
                    flipped={flipped}
                    disabled={boardDisabled}
                    slidingMove={slidingMove}
                    onSquareClick={handleSquareClick}
                    onSquareDrop={handleSquareDrop}
                  />
                </div>
              </div>
            </div>

            {/* Bottom Player Strip */}
            <div className="flex items-center justify-between px-0.5 min-h-[20px]">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="font-medium text-slate-200">
                  {bottomIsPlayer
                    ? `${playerProfile.name || 'Bạn'} · ${activeClassBadge}`
                    : activeWaifu.name}
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {bottomSideColor === 'w' ? 'Trắng' : 'Đen'}
                </span>
              </div>
              <CapturedStrip
                capturedPieces={bottomCapturedPieces}
                capturedColor={bottomCapturedColor}
                advantage={bottomAdvantage}
                piecePreset={resolvedSkin.piecePreset}
                customPieces={resolvedSkin.customPieces}
              />
            </div>

            {/* Mobile In-Game Actions + Underline Tabs BELOW the board */}
            <div className="lg:hidden flex flex-col gap-2 pt-1">
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowSetupModal(true)}
                  className="ed-btn-primary flex-col gap-0.5 py-2 px-1 text-[11px]"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  Setup
                </button>
                <button
                  type="button"
                  onClick={handleUndoClick}
                  disabled={!canUndo}
                  className="ed-btn flex-col gap-0.5 py-2 px-1 text-[11px] bg-[#171a20]"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  Đi lại
                </button>
                <button
                  type="button"
                  onClick={handleResign}
                  disabled={Boolean(gameResult) || isThinking}
                  className="ed-btn-danger flex-col gap-0.5 py-2 px-1 text-[11px] bg-[#171a20]"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Đầu hàng
                </button>
                <button
                  type="button"
                  onClick={() => setShowRoster(true)}
                  className="ed-btn flex-col gap-0.5 py-2 px-1 text-[11px] bg-[#171a20]"
                >
                  <Users className="w-3.5 h-3.5" />
                  Waifu
                </button>
              </div>

              <div
                className="ed-tablist grid grid-cols-2"
                role="tablist"
                aria-label="Chọn bảng phân tích hoặc trò chuyện trên điện thoại"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'analysis'}
                  onClick={() => setRightTab('analysis')}
                  className="ed-tab"
                >
                  Phân tích / PGN
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'chat'}
                  onClick={() => setRightTab('chat')}
                  className="ed-tab"
                >
                  Chat / Sự kiện
                </button>
              </div>

              {rightTab === 'analysis' ? (
                <AnalysisPanel
                  analysisEnabled={analysisEnabled}
                  hintEnabled={hintEnabled}
                  onToggleAnalysis={handleToggleAnalysis}
                  onToggleHint={handleToggleHint}
                  analysisDepth={analysisDepth}
                  onChangeAnalysisDepth={handleChangeAnalysisDepth}
                  engineStatus={engineStatus}
                  effectiveElo={Math.max(
                    400,
                    Math.min(
                      3000,
                      activeWaifu.elo +
                        composeAiModifiers(difficulty, moodState, activeEvent).eloDelta
                    )
                  )}
                  lastAnalysis={lastAnalysis}
                  evalWhiteCp={evalWhiteCp}
                  bestMoveHint={bestMoveHint}
                  moveRecords={moveRecords}
                  isThinking={isThinking}
                  thinkingLabel={thinkingLabel}
                  aiPaceMode={aiPaceMode}
                  onChangeAiPaceMode={handleChangeAiPaceMode}
                  onSkipWait={handleSkipAiWait}
                  onCancelAi={handleCancelAi}
                  onOpenReview={handleOpenReview}
                  compact
                />
              ) : (
                <ChatEventsPanel
                  waifu={activeWaifu}
                  waifuName={activeWaifu.name}
                  baseElo={activeWaifu.elo}
                  currentLevel={activeRelLevel}
                  fracturedState={activeProgress.fracturedState ?? null}
                  seenMenuIds={activeProgress.seenUnlockedMenuIds}
                  onMarkMenuSeen={handleMarkMenuSeen}
                  moodState={moodState}
                  activeEvent={activeEvent}
                  chatMessages={chatMessages}
                  eventLog={activeProgress.eventLog}
                  disabled={isThinking}
                  onSendMessage={handleSendChat}
                  compact
                />
              )}
            </div>
          </div>
        </section>

        {/* Right Column (Desktop): Compact Waifu Header + Affection + 2 Tabs + In-game Actions */}
        <div className="hidden lg:block lg:col-span-5">
          <WaifuPanelDesktop
            waifu={activeWaifu}
            avatarUrl={activeAvatarUrl}
            borderConfig={resolvedActiveBorder}
            frameSkin={resolvedSkin}
            dialogue={dialogue}
            isThinking={isThinking}
            thinkingLabel={thinkingLabel}
            aiPaceMode={aiPaceMode}
            onChangeAiPaceMode={handleChangeAiPaceMode}
            onSkipWait={handleSkipAiWait}
            stats={activeStats}
            sessionStats={activeSessionStats}
            progress={activeProgress}
            moodState={moodState}
            activeEvent={activeEvent}
            chatMessages={chatMessages}
            analysisEnabled={analysisEnabled}
            hintEnabled={hintEnabled}
            analysisDepth={analysisDepth}
            onChangeAnalysisDepth={handleChangeAnalysisDepth}
            engineStatus={engineStatus}
            lastAnalysis={lastAnalysis}
            evalWhiteCp={evalWhiteCp}
            bestMoveHint={bestMoveHint}
            moveRecords={moveRecords}
            activeTab={rightTab}
            onTabChange={setRightTab}
            onToggleAnalysis={handleToggleAnalysis}
            onToggleHint={handleToggleHint}
            onSendMessage={handleSendChat}
            onMarkMenuSeen={handleMarkMenuSeen}
            playerClassBadge={activeClassBadge}
            onCancelAi={handleCancelAi}
            onOpenReview={handleOpenReview}
            canUndo={canUndo}
            gameEnded={Boolean(gameResult)}
            onOpenSetup={() => setShowSetupModal(true)}
            onUndo={handleUndoClick}
            onResign={handleResign}
            onOpenRoster={() => setShowRoster(true)}
            onOpenBorder={() => {
              setBorderTargetWaifuId(activeWaifu.id);
              setShowBorderModal(true);
            }}
            onEditWaifu={() => setEditorTarget({ open: true, waifu: activeWaifu })}
          />
        </div>
      </main>
      )}

      {/* Modals */}
      {showSetupModal && (
        <SetupModal
          waifus={waifus}
          activeWaifuId={activeWaifu.id}
          sidePreference={sidePreference}
          difficulty={difficulty}
          progressMap={progressMap}
          mediaMap={mediaMap}
          borderByWaifu={borderByWaifu}
          onStart={handleStartFromSetup}
          onClose={() => setShowSetupModal(false)}
        />
      )}

      {showBorderModal && (() => {
        const bTarget =
          (borderTargetWaifuId && waifus.find((w) => w.id === borderTargetWaifuId)) ||
          activeWaifu;
        const bCfg =
          borderByWaifu[bTarget.id] ?? getBorderPresetForElo(bTarget.elo).config;
        return (
          <BorderModal
            waifu={bTarget}
            avatarUrl={resolveMediaUrl(bTarget.avatar)}
            currentBorder={bCfg}
            mediaMap={mediaMap}
            savedPresets={borderPresets}
            onApplyBorder={handleApplyBorder}
            onSavePreset={handleSaveBorderPreset}
            onDeletePreset={handleDeleteBorderPreset}
            onClose={() => {
              setShowBorderModal(false);
              setBorderTargetWaifuId(null);
            }}
          />
        );
      })()}

      {pendingPromotion && (
        <PromotionModal
          color={pendingPromotion.color}
          piecePreset={resolvedSkin.piecePreset}
          customPieces={resolvedSkin.customPieces}
          onSelect={(piece) =>
            commitPlayerMove(
              pendingPromotion.from as Square,
              pendingPromotion.to as Square,
              piece
            )
          }
          onCancel={() => setPendingPromotion(null)}
        />
      )}

      {showGameOverModal && gameResult && (
        <GameOverModal
          result={gameResult}
          waifu={activeWaifu}
          avatarUrl={activeAvatarUrl}
          cgImageUrl={gameOverCgUrl || undefined}
          playerColor={playerColor}
          reactionLine={dialogue.text}
          onPlayAgain={() => startNewGame(activeWaifu, sidePreference)}
          onRematch={handleRematch}
          onOpenRoster={() => {
            setShowGameOverModal(false);
            setShowSetupModal(true);
          }}
          onOpenReview={() => {
            setShowGameOverModal(false);
            handleOpenReview();
          }}
          onClose={() => setShowGameOverModal(false)}
        />
      )}

      {showGameReview && (
        <GameReviewModal
          entries={moveReviewEntries}
          waifuName={activeWaifu.name}
          playerColor={playerColor}
          skin={resolvedSkin}
          onClose={() => setShowGameReview(false)}
        />
      )}

      {showSkinModal && (
        <SkinModal
          skin={skin}
          resolvedSkin={resolvedSkin}
          pageBg={pageBg}
          resolvedPageBgImage={resolvedPageBgImage}
          activeWaifuName={activeWaifu.name}
          activeWaifuPageBgPreset={activeWaifu.pageBgPreset}
          savedPresets={skinPresets}
          savedSquarePresets={squarePresets}
          savedPiecePresets={piecePresets}
          onChange={handleSkinChange}
          onChangePageBg={handlePageBgChange}
          onPreviewWallpaper={handlePreviewWallpaper}
          onSavePreset={handleSaveSkinPreset}
          onDeletePreset={handleDeleteSkinPreset}
          onSaveSquarePreset={handleSaveSquarePreset}
          onDeleteSquarePreset={handleDeleteSquarePreset}
          onSavePiecePreset={handleSavePiecePreset}
          onRenamePiecePreset={handleRenamePiecePreset}
          onDeletePiecePreset={handleDeletePiecePreset}
          initialTab={skinInitialTab}
          onImportBackup={handleImportBackup}
          onBackupExported={() =>
            recordAchievement((s) => ({ ...s, backupsExported: s.backupsExported + 1 }))
          }
          onCleanupOrphans={handleCleanupOrphanMedia}
          onClose={() => {
            setShowSkinModal(false);
            setSkinInitialTab(undefined);
          }}
        />
      )}

      {showRoster && (
        <RosterModal
          waifus={waifus}
          activeWaifuId={activeWaifu.id}
          statsMap={statsMap}
          progressMap={progressMap}
          mediaMap={mediaMap}
          onSelect={handleSelectWaifu}
          onCreateNew={() => setEditorTarget({ open: true, waifu: null })}
          onEdit={(w) => setEditorTarget({ open: true, waifu: w })}
          onDelete={handleDeleteWaifu}
          onImportWaifu={handleImportWaifu}
          onClose={() => setShowRoster(false)}
        />
      )}

      {editorTarget.open && (
        <WaifuEditorModal
          initialWaifu={editorTarget.waifu}
          progress={
            editorTarget.waifu
              ? progressMap[editorTarget.waifu.id] ?? createEmptyProgress()
              : undefined
          }
          isThinking={isThinking}
          mediaMap={mediaMap}
          onSave={handleSaveEditorWaifu}
          onResetAffection={handleResetAffection}
          onSetLockedRoute={handleSetLockedRoute}
          onClose={() => setEditorTarget({ open: false, waifu: null })}
        />
      )}

      {confirmUndoMsg && (
        <ConfirmUndoModal
          message={confirmUndoMsg}
          onConfirm={performSynchronizedUndo}
          onCancel={() => setConfirmUndoMsg(null)}
        />
      )}
    </div>
  );
}
