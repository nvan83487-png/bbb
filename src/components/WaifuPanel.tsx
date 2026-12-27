import { useEffect, useRef, useState } from 'react';
import {
  Flag,
  Frame,
  Lock,
  PencilLine,
  Settings2,
  Undo2,
  Users
} from 'lucide-react';
import type {
  ActiveMidGameEvent,
  AiPaceMode,
  AvatarBorderConfig,
  BestMoveHint,
  BoardSkinConfig,
  BotMoodState,
  ChatMessage,
  DialogueDisplay,
  EngineStatusInfo,
  InteractionMenuItem,
  MatchStats,
  MoveAnalysis,
  MoveRecord,
  WaifuCharacter,
  WaifuProgress
} from '../types/chess';
import {
  computeEffectiveElo,
  getFracturedTheme,
  getRelationshipStatus
} from '../utils/waifuSystems';
import { AnalysisPanel } from './AnalysisPanel';
import { ChatEventsPanel } from './ChatEventsPanel';
import { WaifuAvatar } from './WaifuAvatar';

interface WaifuPanelProps {
  waifu: WaifuCharacter;
  avatarUrl: string;
  borderConfig?: AvatarBorderConfig;
  frameSkin: BoardSkinConfig;
  dialogue: DialogueDisplay;
  isThinking: boolean;
  thinkingLabel?: string;
  aiPaceMode: AiPaceMode;
  onChangeAiPaceMode: (mode: AiPaceMode) => void;
  onSkipWait?: () => void;
  stats: MatchStats;
  sessionStats: MatchStats;
  progress: WaifuProgress;
  moodState: BotMoodState;
  activeEvent: ActiveMidGameEvent | null;
  chatMessages: ChatMessage[];
  analysisEnabled: boolean;
  hintEnabled: boolean;
  analysisDepth: number;
  onChangeAnalysisDepth: (depth: number) => void;
  engineStatus: EngineStatusInfo;
  lastAnalysis: MoveAnalysis | null;
  evalWhiteCp: number;
  bestMoveHint: BestMoveHint | null;
  moveRecords: MoveRecord[];
  activeTab: 'analysis' | 'chat';
  onTabChange: (tab: 'analysis' | 'chat') => void;
  onToggleAnalysis: () => void;
  onToggleHint: () => void;
  onSendMessage: (text: string, menuItem?: InteractionMenuItem) => void;
  onMarkMenuSeen?: (ids: string[]) => void;
  playerClassBadge?: string;
  onCancelAi?: () => void;
  onOpenReview?: () => void;
  canUndo: boolean;
  gameEnded: boolean;
  onOpenSetup: () => void;
  onUndo: () => void;
  onResign: () => void;
  onOpenRoster: () => void;
  onOpenBorder: () => void;
  onEditWaifu: () => void;
}

/**
 * Stable typewriter hook that never resets mid-sentence when isThinking flips
 * and reveals the full text quickly so lines never stall truncated.
 */
function useStableTypewriter(fullText: string, triggerKey: number): [string, () => void] {
  const [displayed, setDisplayed] = useState(fullText);
  const timerRef = useRef<number | null>(null);
  const latestTextRef = useRef(fullText);
  latestTextRef.current = fullText;

  const revealAll = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setDisplayed(latestTextRef.current);
  };

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (!fullText) {
      setDisplayed('');
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || fullText.length <= 16) {
      setDisplayed(fullText);
      return;
    }

    const chunk = Math.max(2, Math.ceil(fullText.length / 26));
    let idx = Math.min(fullText.length, chunk * 2);
    setDisplayed(fullText.slice(0, idx));

    timerRef.current = window.setInterval(() => {
      idx += chunk;
      if (idx >= fullText.length) {
        setDisplayed(fullText);
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
      } else {
        setDisplayed(fullText.slice(0, idx));
      }
    }, 16);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [fullText, triggerKey]);

  return [displayed, revealAll];
}

export function WaifuPanelDesktop({
  waifu,
  avatarUrl,
  borderConfig,
  frameSkin,
  dialogue,
  isThinking,
  thinkingLabel,
  aiPaceMode,
  onChangeAiPaceMode,
  onSkipWait,
  stats,
  sessionStats,
  progress,
  moodState,
  activeEvent,
  chatMessages,
  analysisEnabled,
  hintEnabled,
  analysisDepth,
  onChangeAnalysisDepth,
  engineStatus,
  lastAnalysis,
  evalWhiteCp,
  bestMoveHint,
  moveRecords,
  activeTab,
  onTabChange,
  onToggleAnalysis,
  onToggleHint,
  onSendMessage,
  onMarkMenuSeen,
  playerClassBadge,
  onCancelAi,
  onOpenReview,
  canUndo,
  gameEnded,
  onOpenSetup,
  onUndo,
  onResign,
  onOpenRoster,
  onOpenBorder,
  onEditWaifu
}: WaifuPanelProps) {
  const [typedText, revealAll] = useStableTypewriter(dialogue.text, dialogue.nonce);
  const rel = getRelationshipStatus(waifu, progress.affection);
  const eloInfo = computeEffectiveElo(waifu.elo, moodState, activeEvent);
  const frac = progress.fracturedState ?? null;
  const fracTheme = frac ? getFracturedTheme(frac.type) : null;

  const panelBg = frameSkin.frameBgColor || '#171a20';
  const panelBgWithAlpha = /^#[0-9a-fA-F]{6}$/.test(panelBg) ? `${panelBg}f2` : panelBg;
  const panelBorderColor = fracTheme
    ? fracTheme.panelBorder
    : frameSkin.frameBorderColor || 'rgba(235, 228, 214, 0.14)';
  const panelBorderWidth = fracTheme
    ? Math.max(1, frameSkin.frameBorderWidth ?? 1)
    : frameSkin.frameBorderWidth ?? 1;

  return (
    <aside
      className="flex flex-col h-[calc(100vh-72px)] max-h-[820px] min-h-[540px] rounded-[8px] p-3.5 gap-2.5 overflow-hidden transition-colors duration-200"
      style={{
        backgroundColor: panelBgWithAlpha,
        border: panelBorderWidth > 0 ? `${panelBorderWidth}px solid ${panelBorderColor}` : 'none'
      }}
      aria-label="Thông tin đối thủ, phân tích và trò chuyện"
    >
      {/* Compact Editorial Character Header */}
      <div className="space-y-2.5 shrink-0 pb-2.5 border-b border-[#ebe4d6]/14">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenBorder}
            title="Nhấn để đổi viền Avatar"
            aria-label={`Đổi viền cho ${waifu.name}`}
            className="shrink-0 rounded-[6px] focus-visible:outline-1 focus-visible:outline-[#c8a96e] cursor-pointer"
          >
            <WaifuAvatar
              src={avatarUrl}
              name={waifu.name}
              emotion={dialogue.emotion}
              accentColor={fracTheme ? fracTheme.avatarRing : '#c8a96e'}
              borderConfig={borderConfig}
              sizeClass="w-16 h-16"
              shape="square"
            />
          </button>

          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <h2 className="font-display text-[17px] font-semibold text-[#ede8de] truncate leading-tight">
                {waifu.name}
              </h2>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={onOpenBorder}
                  title="Đổi viền avatar"
                  aria-label={`Mở cài đặt viền cho ${waifu.name}`}
                  className="p-1.5 rounded-[4px] text-[#9a958b] hover:text-[#c8a96e] hover:bg-[#ebe4d6]/5 transition-colors cursor-pointer"
                >
                  <Frame className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onEditWaifu}
                  title="Chỉnh sửa nhân vật"
                  aria-label={`Chỉnh sửa ${waifu.name}`}
                  className="p-1.5 rounded-[4px] text-[#9a958b] hover:text-[#ede8de] hover:bg-[#ebe4d6]/5 transition-colors cursor-pointer"
                >
                  <PencilLine className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#9a958b] min-w-0">
              <span className="font-mono font-semibold text-[#c8a96e] tabular-nums whitespace-nowrap">
                {eloInfo.delta === 0 ? (
                  `ELO ${eloInfo.baseElo}`
                ) : (
                  <>
                    ELO {eloInfo.baseElo} →{' '}
                    <span className={eloInfo.delta > 0 ? 'text-[#96bda2]' : 'text-[#e0a29e]'}>
                      {eloInfo.effectiveElo}
                    </span>{' '}
                    <span className="text-[10px] text-[#9a958b]">
                      ({eloInfo.delta > 0 ? `+${eloInfo.delta}` : eloInfo.delta})
                    </span>
                  </>
                )}
              </span>
              <span className="text-[#ebe4d6]/25 shrink-0" aria-hidden="true">·</span>
              <span className="truncate">{waifu.role}</span>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[#9a958b]">
              <div className="flex items-center gap-1.5" title="Tỉ số phiên hiện tại / Tích lũy hồ sơ">
                <span>
                  Phiên{' '}
                  <strong className="text-[#ede8de] font-medium">
                    {sessionStats.wins}/{sessionStats.draws}/{sessionStats.losses}
                  </strong>
                </span>
                <span className="text-[#ebe4d6]/25" aria-hidden="true">·</span>
                <span className="text-[10.5px]">
                  Tổng{' '}
                  <strong className="text-[#96bda2] font-medium">{stats.wins}</strong>/
                  <strong className="text-[#c8a96e] font-medium">{stats.draws}</strong>/
                  <strong className="text-[#e0a29e] font-medium">{stats.losses}</strong>
                </span>
              </div>
              <span className="text-[10.5px] font-sans text-[#ede8de]/80 whitespace-nowrap">
                {moodState.label}
                {moodState.turnsLeft > 0 ? ` (${moodState.turnsLeft})` : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Affection hairline progress */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10.5px] text-[#9a958b]">
            <span className="flex items-center gap-1.5 truncate">
              <span>
                Mốc {rel.current.level}:{' '}
                <strong className="text-[#ede8de] font-medium">{rel.current.name}</strong>
              </span>
              {progress.lockedRouteLevel != null && (
                <span
                  title={`Đang khóa tuyến ở Mốc ${progress.lockedRouteLevel}`}
                  className="inline-flex items-center text-[#c8a96e]"
                >
                  <Lock className="w-2.5 h-2.5" />
                </span>
              )}
            </span>
            <span className="font-mono text-[#c8a96e] tabular-nums shrink-0">
              {rel.next ? `${progress.affection}/${rel.next.threshold}` : `${progress.affection} (Tối đa)`}
            </span>
          </div>
          <div className="h-[3px] w-full bg-[#ebe4d6]/12 overflow-hidden rounded-[2px]">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${Math.round(rel.progressPct)}%`,
                backgroundColor: fracTheme ? fracTheme.avatarRing : '#c8a96e'
              }}
            />
          </div>

          {frac && fracTheme && (
            <div className="border border-[#c96f6b]/35 bg-[#111317] rounded-[4px] px-2.5 py-1.5 text-[10.5px] leading-snug space-y-0.5 text-[#e8b9b6]">
              <div className="flex items-center justify-between gap-2 font-medium">
                <span className="flex items-center gap-1 truncate">
                  <Lock className="w-3 h-3 shrink-0" />
                  Rạn nứt: {frac.label} · Tạm khóa +thân mật
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  Dỗ {frac.healProgress}/2
                </span>
              </div>
              <div className="text-[#9a958b] truncate" title={frac.reliefGoal}>
                {frac.reliefGoal}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Editorial Dialogue Excerpt */}
      <div
        onClick={revealAll}
        title="Nhấn để hiện nhanh toàn bộ câu thoại"
        className="shrink-0 border border-[#ebe4d6]/14 bg-[#111317] rounded-[6px] px-3 py-2 flex flex-col gap-1 cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <span className="text-[#c8a96e] font-medium">{dialogue.label}</span>
          {activeEvent ? (
            <span className="text-[#ede8de] truncate">
              {activeEvent.event.title} ({activeEvent.turnsLeft})
            </span>
          ) : (
            <span className="font-mono text-[10px] text-[#9a958b] whitespace-nowrap">
              {playerClassBadge ? `${playerClassBadge} · ` : ''}
              {isThinking
                ? thinkingLabel || 'Đang suy nghĩ...'
                : gameEnded
                  ? 'Kết thúc ván'
                  : 'Lượt bạn'}
            </span>
          )}
        </div>
        <p className="text-[12.5px] leading-snug text-[#ede8de] max-h-[82px] overflow-y-auto custom-scroll break-words">
          {typedText ? `“${typedText}”` : isThinking ? '…' : ''}
        </p>
      </div>

      {/* Shared Underline Tab Bar */}
      <div
        className="ed-tablist grid grid-cols-2 shrink-0"
        role="tablist"
        aria-label="Chọn bảng phân tích hoặc trò chuyện"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'analysis'}
          onClick={() => onTabChange('analysis')}
          className="ed-tab"
        >
          Phân tích / PGN
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'chat'}
          onClick={() => onTabChange('chat')}
          className="ed-tab"
        >
          Chat / Sự kiện
        </button>
      </div>

      {/* Main Right-Column Content */}
      <div className="flex-1 min-h-0 flex flex-col">
        {activeTab === 'analysis' ? (
          <AnalysisPanel
            analysisEnabled={analysisEnabled}
            hintEnabled={hintEnabled}
            onToggleAnalysis={onToggleAnalysis}
            onToggleHint={onToggleHint}
            analysisDepth={analysisDepth}
            onChangeAnalysisDepth={onChangeAnalysisDepth}
            engineStatus={engineStatus}
            effectiveElo={eloInfo.effectiveElo}
            lastAnalysis={lastAnalysis}
            evalWhiteCp={evalWhiteCp}
            bestMoveHint={bestMoveHint}
            moveRecords={moveRecords}
            isThinking={isThinking}
            thinkingLabel={thinkingLabel}
            aiPaceMode={aiPaceMode}
            onChangeAiPaceMode={onChangeAiPaceMode}
            onSkipWait={onSkipWait}
            onCancelAi={onCancelAi}
            onOpenReview={onOpenReview}
          />
        ) : (
          <ChatEventsPanel
            waifu={waifu}
            waifuName={waifu.name}
            baseElo={waifu.elo}
            currentLevel={rel.current.level}
            fracturedState={frac}
            seenMenuIds={progress.seenUnlockedMenuIds}
            onMarkMenuSeen={onMarkMenuSeen}
            moodState={moodState}
            activeEvent={activeEvent}
            chatMessages={chatMessages}
            eventLog={progress.eventLog}
            disabled={isThinking}
            onSendMessage={onSendMessage}
          />
        )}
      </div>

      {/* In-Game Flat Actions */}
      <div className="grid grid-cols-2 gap-1.5 shrink-0 pt-1">
        <button
          type="button"
          onClick={onOpenSetup}
          className="ed-btn-primary py-2"
        >
          <Settings2 className="w-3.5 h-3.5" />
          Ván mới / Setup
        </button>
        <button
          type="button"
          onClick={onOpenRoster}
          className="ed-btn py-2"
        >
          <Users className="w-3.5 h-3.5" />
          Thư viện Waifu
        </button>
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="ed-btn py-2"
        >
          <Undo2 className="w-3.5 h-3.5" />
          Đi lại
        </button>
        <button
          type="button"
          onClick={onResign}
          disabled={gameEnded || isThinking}
          className="ed-btn-danger py-2"
        >
          <Flag className="w-3.5 h-3.5" />
          Đầu hàng
        </button>
      </div>
    </aside>
  );
}

interface WaifuHeaderMobileProps {
  waifu: WaifuCharacter;
  avatarUrl: string;
  borderConfig?: AvatarBorderConfig;
  dialogue: DialogueDisplay;
  isThinking: boolean;
  thinkingLabel?: string;
  stats: MatchStats;
  progress: WaifuProgress;
  moodState: BotMoodState;
  activeEvent: ActiveMidGameEvent | null;
  onOpenBorder: () => void;
}

export function WaifuHeaderMobile({
  waifu,
  avatarUrl,
  borderConfig,
  dialogue,
  isThinking,
  thinkingLabel,
  stats,
  progress,
  moodState,
  activeEvent,
  onOpenBorder
}: WaifuHeaderMobileProps) {
  const [typedText, revealAll] = useStableTypewriter(dialogue.text, dialogue.nonce);
  const rel = getRelationshipStatus(waifu, progress.affection);
  const eloInfo = computeEffectiveElo(waifu.elo, moodState, activeEvent);
  const frac = progress.fracturedState ?? null;
  const fracTheme = frac ? getFracturedTheme(frac.type) : null;

  return (
    <div
      className="rounded-[6px] bg-[#171a20] border px-3 py-2 space-y-1.5 transition-colors duration-200"
      style={{
        borderColor: fracTheme ? fracTheme.panelBorder : 'rgba(235, 228, 214, 0.14)',
        borderWidth: '1px'
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenBorder}
          aria-label={`Đổi viền cho ${waifu.name}`}
          className="shrink-0 rounded-[4px] focus-visible:outline-1 focus-visible:outline-[#c8a96e] cursor-pointer"
        >
          <WaifuAvatar
            src={avatarUrl}
            name={waifu.name}
            emotion={dialogue.emotion}
            accentColor={fracTheme ? fracTheme.avatarRing : '#c8a96e'}
            borderConfig={borderConfig}
            sizeClass="w-11 h-11"
            shape="square"
          />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="font-display text-sm font-semibold text-[#ede8de] truncate">
              {waifu.name}
            </span>
            <span className="font-mono text-[10.5px] font-semibold text-[#c8a96e] tabular-nums shrink-0">
              {eloInfo.delta === 0
                ? `ELO ${eloInfo.baseElo}`
                : `${eloInfo.baseElo}→${eloInfo.effectiveElo}`}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-[10px] min-w-0 text-[#9a958b]">
            <div className="flex items-center gap-1 min-w-0 truncate">
              <span className="text-[#c8a96e] font-medium shrink-0">{dialogue.label}</span>
              {!dialogue.label.startsWith(moodState.label) && (
                <>
                  <span className="text-[#ebe4d6]/25 shrink-0" aria-hidden="true">·</span>
                  <span className="truncate">
                    {moodState.label}
                    {moodState.turnsLeft > 0 ? ` (${moodState.turnsLeft})` : ''}
                  </span>
                </>
              )}
            </div>
            <span className="font-mono tabular-nums shrink-0">
              {rel.current.name} · {stats.wins}/{stats.draws}/{stats.losses}
            </span>
          </div>
        </div>
      </div>

      {frac && fracTheme && (
        <div className="rounded-[4px] border border-[#c96f6b]/35 bg-[#111317] px-2 py-1 text-[10px] flex items-center justify-between gap-2 text-[#e8b9b6]">
          <span className="flex items-center gap-1 font-medium truncate">
            <Lock className="w-2.5 h-2.5 shrink-0" />
            Rạn nứt: {frac.label}
          </span>
          <span className="font-mono tabular-nums shrink-0">Dỗ {frac.healProgress}/2</span>
        </div>
      )}

      <p
        onClick={revealAll}
        className="text-xs leading-snug text-[#ede8de] bg-[#111317] border border-[#ebe4d6]/12 rounded-[4px] px-2.5 py-1.5 max-h-[68px] overflow-y-auto custom-scroll break-words cursor-pointer"
      >
        {isThinking && thinkingLabel
          ? `… ${thinkingLabel}`
          : typedText
            ? `“${typedText}”`
            : isThinking
              ? '…'
              : ''}
      </p>
    </div>
  );
}
