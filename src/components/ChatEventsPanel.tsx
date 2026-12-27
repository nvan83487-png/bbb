import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  MessageSquare,
  Search,
  Send,
  Sparkles,
  X
} from 'lucide-react';
import type {
  ActiveMidGameEvent,
  BotMoodState,
  ChatMessage,
  FracturedState,
  InteractionMenuItem,
  WaifuCharacter,
  WaifuEventLogEntry
} from '../types/chess';
import { computeEffectiveElo } from '../utils/waifuSystems';
import {
  ACTION_TONE_LABELS,
  ACTION_TONES_LIST,
  getEffectiveActionMenu,
  getEffectiveSpeechMenu,
  getNewlyUnlockedMenuIds,
  isMenuItemUnlocked,
  SPEECH_TONE_LABELS,
  SPEECH_TONES_LIST
} from '../data/interactionMenus';

interface ChatEventsPanelProps {
  waifu?: WaifuCharacter;
  waifuName: string;
  baseElo: number;
  currentLevel?: number;
  fracturedState?: FracturedState | null;
  seenMenuIds?: string[];
  onMarkMenuSeen?: (ids: string[]) => void;
  moodState: BotMoodState;
  activeEvent: ActiveMidGameEvent | null;
  chatMessages: ChatMessage[];
  eventLog: WaifuEventLogEntry[];
  disabled?: boolean;
  onSendMessage: (text: string, menuItem?: InteractionMenuItem) => void;
  compact?: boolean;
}

const MOOD_NAME_VI: Record<string, string> = {
  calm: 'Bình tĩnh',
  hurt: 'Tự ái',
  flustered: 'Bối rối',
  hyped: 'Hưng phấn',
  annoyed: 'Bực bội'
};

export function ChatEventsPanel({
  waifu,
  waifuName,
  baseElo,
  currentLevel = 1,
  fracturedState = null,
  seenMenuIds,
  onMarkMenuSeen,
  moodState,
  activeEvent,
  chatMessages,
  eventLog,
  disabled = false,
  onSendMessage,
  compact = false
}: ChatEventsPanelProps) {
  const [input, setInput] = useState('');
  const [selectedItem, setSelectedItem] = useState<InteractionMenuItem | null>(null);
  const [subTab, setSubTab] = useState<'chat' | 'log'>('chat');
  const [openMenu, setOpenMenu] = useState<'speech' | 'action' | null>(null);
  const [menuQuery, setMenuQuery] = useState('');
  const [menuTone, setMenuTone] = useState<string>('all');

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const speechMenu = useMemo(() => getEffectiveSpeechMenu(waifu), [waifu]);
  const actionMenu = useMemo(() => getEffectiveActionMenu(waifu), [waifu]);

  const newSpeechIds = useMemo(
    () => new Set(getNewlyUnlockedMenuIds(speechMenu, currentLevel, fracturedState, seenMenuIds)),
    [speechMenu, currentLevel, fracturedState, seenMenuIds]
  );
  const newActionIds = useMemo(
    () => new Set(getNewlyUnlockedMenuIds(actionMenu, currentLevel, fracturedState, seenMenuIds)),
    [actionMenu, currentLevel, fracturedState, seenMenuIds]
  );

  useEffect(() => {
    if (subTab === 'chat' && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages.length, subTab]);

  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement;
        if (!target.closest?.('[data-menu-trigger="true"]')) {
          setOpenMenu(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [openMenu]);

  const handleToggleMenu = (kind: 'speech' | 'action') => {
    if (openMenu === kind) {
      setOpenMenu(null);
      return;
    }
    setOpenMenu(kind);
    setMenuTone('all');
    setMenuQuery('');
  };

  const handleCloseMenu = () => {
    if (openMenu === 'speech' && newSpeechIds.size > 0 && onMarkMenuSeen) {
      onMarkMenuSeen(Array.from(newSpeechIds));
    } else if (openMenu === 'action' && newActionIds.size > 0 && onMarkMenuSeen) {
      onMarkMenuSeen(Array.from(newActionIds));
    }
    setOpenMenu(null);
  };

  const activeList = openMenu === 'speech' ? speechMenu : openMenu === 'action' ? actionMenu : [];
  const activeToneList = openMenu === 'speech' ? SPEECH_TONES_LIST : ACTION_TONES_LIST;
  const activeToneLabels =
    openMenu === 'speech'
      ? (SPEECH_TONE_LABELS as Record<string, string>)
      : (ACTION_TONE_LABELS as Record<string, string>);
  const activeNewSet = openMenu === 'speech' ? newSpeechIds : newActionIds;

  const filteredMenu = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    return activeList.filter((it) => {
      if (menuTone !== 'all' && it.tone !== menuTone) return false;
      if (
        q &&
        !it.label.toLowerCase().includes(q) &&
        !it.text.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeList, menuTone, menuQuery]);

  const handlePickItem = (item: InteractionMenuItem, sendNow: boolean) => {
    const check = isMenuItemUnlocked(item, currentLevel, fracturedState);
    if (!check.unlocked) return;

    if (onMarkMenuSeen && activeNewSet.has(item.id)) {
      onMarkMenuSeen([item.id]);
    }

    if (sendNow) {
      if (disabled) return;
      onSendMessage(item.text, item);
      setInput('');
      setSelectedItem(null);
      setOpenMenu(null);
      return;
    }

    setInput(item.text);
    setSelectedItem(item);
    setOpenMenu(null);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    const itemToPass =
      selectedItem && trimmed === selectedItem.text.trim() ? selectedItem : undefined;
    onSendMessage(trimmed, itemToPass);
    setInput('');
    setSelectedItem(null);
  };

  const eloInfo = computeEffectiveElo(baseElo, moodState, activeEvent);

  return (
    <div className="relative flex flex-col flex-1 min-h-[260px] rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 overflow-hidden">
      {/* Flat metadata & underline sub-tab header */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 pt-1.5 border-b border-[#ebe4d6]/14">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pb-1.5 min-w-0 text-[11px] text-[#9a958b]">
          <span className="text-[#ede8de] font-medium whitespace-nowrap">
            {moodState.label}
            {moodState.turnsLeft > 0 ? ` · ${moodState.turnsLeft}` : ''}
          </span>
          <span className="text-[#ebe4d6]/25" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums whitespace-nowrap">
            {eloInfo.delta === 0 ? (
              `ELO ${eloInfo.baseElo}`
            ) : (
              <>
                {eloInfo.baseElo}→
                <strong className={eloInfo.delta > 0 ? 'text-[#96bda2]' : 'text-[#e0a29e]'}>
                  {eloInfo.effectiveElo}
                </strong>{' '}
                ({eloInfo.delta > 0 ? `+${eloInfo.delta}` : eloInfo.delta})
              </>
            )}
          </span>
          {activeEvent && (
            <>
              <span className="text-[#ebe4d6]/25" aria-hidden="true">·</span>
              <span className="text-[#c8a96e] truncate max-w-[160px]">
                {activeEvent.event.title} ({activeEvent.turnsLeft})
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'chat'}
            onClick={() => setSubTab('chat')}
            className="ed-tab py-1.5 px-1 text-[11px]"
          >
            Chat
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'log'}
            onClick={() => setSubTab('log')}
            className="ed-tab py-1.5 px-1 text-[11px] font-mono tabular-nums"
          >
            Log ({eventLog.length})
          </button>
        </div>
      </div>

      {subTab === 'chat' ? (
        <>
          <div
            ref={scrollRef}
            className={`flex-1 min-h-[110px] overflow-y-auto custom-scroll px-3 py-2.5 space-y-2 ${
              compact ? 'max-h-[190px]' : ''
            }`}
          >
            {chatMessages.length === 0 ? (
              <div className="h-full min-h-[82px] flex items-center justify-center text-center px-3">
                <p className="text-xs text-[#9a958b] leading-relaxed">
                  Mở menu <span className="text-[#ede8de] font-medium">Lời nói</span> hoặc{' '}
                  <span className="text-[#ede8de] font-medium">Hành động</span> để chọn kịch bản theo Mốc thân mật, hoặc tự gõ tin nhắn /{' '}
                  <span className="font-mono text-[#ede8de]">*hành động*</span>.
                </p>
              </div>
            ) : (
              chatMessages.map((msg) => {
                if (msg.sender === 'event') {
                  return (
                    <div
                      key={msg.id}
                      className="rounded-[4px] bg-[#171a20] border border-[#c8a96e]/30 px-2.5 py-1.5 text-[11px] text-[#e5cfa0]"
                    >
                      <span className="font-medium">Sự kiện · </span>
                      {msg.text}
                    </div>
                  );
                }
                const isPlayer = msg.sender === 'player';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isPlayer ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-[6px] px-3 py-1.5 text-xs leading-relaxed break-words border ${
                        isPlayer
                          ? 'bg-[#c8a96e]/12 border-[#c8a96e]/35 text-[#ede8de]'
                          : 'bg-[#171a20] border-[#ebe4d6]/12 text-[#ede8de]'
                      } ${msg.isAction ? 'italic text-[#e0d8c7]' : ''}`}
                    >
                      {!isPlayer && msg.moodLabel && (
                        <div className="text-[10px] text-[#9a958b] mb-0.5">
                          {waifuName.split(' ')[0]} · {msg.moodLabel}
                        </div>
                      )}
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Popover menu for Lời nói / Hành động */}
          {openMenu && (
            <div
              ref={popoverRef}
              role="dialog"
              aria-label={openMenu === 'speech' ? 'Menu Lời nói' : 'Menu Hành động'}
              data-testid={openMenu === 'speech' ? 'speech-menu-popover' : 'action-menu-popover'}
              className="absolute inset-x-2 bottom-[84px] z-30 max-h-[340px] flex flex-col rounded-[6px] bg-[#171a20] border border-[#c8a96e]/35 shadow-xl overflow-hidden"
            >
              <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-2 border-b border-[#ebe4d6]/14 bg-[#111317]">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#ede8de] flex items-center gap-1.5">
                    <span>{openMenu === 'speech' ? 'Menu Lời nói' : 'Menu Hành động'}</span>
                    <span className="font-mono text-[10px] text-[#9a958b]">
                      Mốc {currentLevel}
                      {fracturedState ? ' · Rạn nứt' : ''}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#9a958b]">
                    Chạm để chèn vào ô nhập · nhấn nút gửi nhanh bên phải để gửi ngay
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCloseMenu}
                  aria-label="Đóng menu"
                  className="p-1 rounded-[4px] text-[#9a958b] hover:text-[#ede8de] hover:bg-[#ebe4d6]/10 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Search + Tone filter */}
              <div className="shrink-0 px-2.5 pt-2 pb-1.5 space-y-1.5 border-b border-[#ebe4d6]/10">
                <div className="flex items-center gap-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/16 px-2.5 py-1.5 focus-within:border-[#c8a96e]">
                  <Search className="w-3.5 h-3.5 text-[#9a958b] shrink-0" />
                  <input
                    type="text"
                    value={menuQuery}
                    onChange={(e) => setMenuQuery(e.target.value)}
                    placeholder="Tìm câu thoại hoặc hành động..."
                    className="w-full min-w-0 bg-transparent text-[11px] text-[#ede8de] placeholder:text-[#9a958b]/80 outline-none border-0 p-0"
                  />
                </div>
                <div className="flex items-center gap-1 overflow-x-auto custom-scroll pb-0.5">
                  {activeToneList.map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => setMenuTone(tone)}
                      className={`px-2 py-0.5 text-[10.5px] rounded-[4px] border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        menuTone === tone
                          ? 'bg-[#c8a96e]/18 border-[#c8a96e]/50 text-[#ede8de]'
                          : 'bg-transparent border-[#ebe4d6]/12 text-[#9a958b] hover:text-[#ede8de]'
                      }`}
                    >
                      {activeToneLabels[tone] ?? tone}
                    </button>
                  ))}
                </div>
              </div>

              {/* Choice list */}
              <div className="flex-1 min-h-[120px] overflow-y-auto custom-scroll divide-y divide-[#ebe4d6]/[0.08]">
                {filteredMenu.length === 0 ? (
                  <div className="py-8 text-center text-[11px] text-[#9a958b]">
                    Không tìm thấy lựa chọn phù hợp.
                  </div>
                ) : (
                  filteredMenu.map((it) => {
                    const status = isMenuItemUnlocked(it, currentLevel, fracturedState);
                    const isNew = status.unlocked && activeNewSet.has(it.id);
                    const toneLabel = activeToneLabels[it.tone] ?? it.tone;
                    const effectParts: string[] = [];
                    if (it.moodEffect) effectParts.push(MOOD_NAME_VI[it.moodEffect] || it.moodEffect);
                    if (it.affectionDelta !== 0) {
                      effectParts.push(
                        `${it.affectionDelta > 0 ? `+${it.affectionDelta}` : it.affectionDelta} TC`
                      );
                    }
                    if (it.bluffChanceMod && Math.abs(it.bluffChanceMod) >= 0.05) {
                      effectParts.push(
                        `Bluff ${it.bluffChanceMod > 0 ? '+' : ''}${Math.round(it.bluffChanceMod * 100)}%`
                      );
                    }
                    if (it.eventTriggerBoost && it.eventTriggerBoost >= 0.05) {
                      effectParts.push(`SK +${Math.round(it.eventTriggerBoost * 100)}%`);
                    }

                    return (
                      <div
                        key={it.id}
                        className={`px-2.5 py-2 flex items-start gap-2 transition-colors ${
                          status.unlocked
                            ? 'hover:bg-[#ebe4d6]/[0.04]'
                            : 'opacity-55 bg-[#111317]/60'
                        }`}
                      >
                        <button
                          type="button"
                          disabled={!status.unlocked}
                          onClick={() => handlePickItem(it, false)}
                          className={`flex-1 min-w-0 text-left space-y-0.5 ${
                            status.unlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px]">
                            {!status.unlocked && (
                              <Lock className="w-3 h-3 text-[#9a958b] shrink-0" />
                            )}
                            <span className="font-semibold text-[#ede8de] truncate">
                              {it.label}
                            </span>
                            <span className="text-[10px] text-[#9a958b]">· {toneLabel}</span>
                            {isNew && (
                              <span className="text-[10px] font-semibold text-[#c8a96e]">
                                · Mới
                              </span>
                            )}
                            {!status.unlocked && status.reason && (
                              <span className="text-[10px] text-[#e0a29e]">
                                · {status.reason}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-[11px] leading-snug break-words ${
                              it.kind === 'action' ? 'italic text-[#e0d8c7]/90' : 'text-[#9a958b]'
                            }`}
                          >
                            {it.text}
                          </p>
                          {effectParts.length > 0 && (
                            <div className="text-[10px] font-mono tabular-nums text-[#c8a96e]/85">
                              {effectParts.join(' · ')}
                            </div>
                          )}
                        </button>

                        {status.unlocked && (
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => handlePickItem(it, true)}
                            title="Gửi ngay lựa chọn này"
                            aria-label={`Gửi ngay ${it.label}`}
                            className="ed-btn p-1.5 shrink-0 mt-0.5"
                          >
                            <Send className="w-3 h-3 text-[#c8a96e]" />
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Two separated menu triggers + free-text composer */}
          <div className="shrink-0 border-t border-[#ebe4d6]/14 bg-[#171a20] px-2.5 py-2 space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  data-menu-trigger="true"
                  data-testid="btn-open-speech-menu"
                  onClick={() => handleToggleMenu('speech')}
                  className={`py-1 px-2.5 text-[11px] shrink-0 ${
                    openMenu === 'speech' ? 'ed-btn-primary' : 'ed-btn'
                  }`}
                >
                  <MessageSquare className="w-3 h-3" />
                  <span>Lời nói</span>
                  {newSpeechIds.size > 0 && (
                    <span className="font-mono text-[9.5px] text-[#c8a96e] ml-0.5">
                      · Mới ({newSpeechIds.size})
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  data-menu-trigger="true"
                  data-testid="btn-open-action-menu"
                  onClick={() => handleToggleMenu('action')}
                  className={`py-1 px-2.5 text-[11px] shrink-0 ${
                    openMenu === 'action' ? 'ed-btn-primary' : 'ed-btn'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Hành động</span>
                  {newActionIds.size > 0 && (
                    <span className="font-mono text-[9.5px] text-[#c8a96e] ml-0.5">
                      · Mới ({newActionIds.size})
                    </span>
                  )}
                </button>
              </div>
              <span className="text-[10px] font-mono text-[#9a958b] whitespace-nowrap shrink-0">
                *...* / [...]
              </span>
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
              <input
                ref={inputRef}
                type="text"
                value={input}
                disabled={disabled}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (selectedItem && e.target.value.trim() !== selectedItem.text.trim()) {
                    setSelectedItem(null);
                  }
                }}
                placeholder="Trò chuyện hoặc *hành động* / [hành động]..."
                aria-label="Nhập tin nhắn gửi bot"
                className="ed-input flex-1 min-w-0 py-2"
              />
              <button
                type="submit"
                disabled={disabled || !input.trim()}
                aria-label="Gửi tin nhắn"
                className="ed-btn-primary py-2 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Gửi</span>
              </button>
            </form>
          </div>
        </>
      ) : (
        <div
          className={`flex-1 min-h-[140px] overflow-y-auto custom-scroll divide-y divide-[#ebe4d6]/[0.08] ${
            compact ? 'max-h-[240px]' : ''
          }`}
        >
          {eventLog.length === 0 ? (
            <div className="h-full min-h-[100px] flex items-center justify-center text-xs text-[#9a958b] text-center px-4">
              Chưa có sự kiện nào được ghi nhận. Tiếp tục thi đấu hoặc trò chuyện với {waifuName.split(' ')[0]}.
            </div>
          ) : (
            [...eventLog].reverse().map((entry) => (
              <div key={entry.id} className="px-3 py-2 space-y-0.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-[#c8a96e] truncate">{entry.title}</span>
                  <span className="text-[10px] text-[#9a958b] shrink-0 font-mono tabular-nums">
                    {new Date(entry.timestamp).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <p className="text-[11px] text-[#9a958b] leading-snug">{entry.detail}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
