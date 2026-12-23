import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import type {
  ActiveMidGameEvent,
  BotMoodState,
  ChatMessage,
  WaifuEventLogEntry
} from '../types/chess';
import { computeEffectiveElo } from '../utils/waifuSystems';

interface ChatEventsPanelProps {
  waifuName: string;
  baseElo: number;
  moodState: BotMoodState;
  activeEvent: ActiveMidGameEvent | null;
  chatMessages: ChatMessage[];
  eventLog: WaifuEventLogEntry[];
  disabled?: boolean;
  onSendMessage: (text: string) => void;
  compact?: boolean;
}

const QUICK_CHIPS: Array<{ label: string; sample: string }> = [
  { label: 'Khiêu khích', sample: 'Hôm nay anh đánh thắng dễ ợt cho mà xem!' },
  { label: 'Năn nỉ', sample: 'Thôi năn nỉ nhẹ tay với anh một nước đi mà…' },
  { label: 'Khen', sample: 'Ván này bạn đánh sắc sảo và cuốn hút thật đấy!' },
  { label: '*Mỉm cười*', sample: '*mỉm cười tự tin và rót thêm tách trà*' }
];

export function ChatEventsPanel({
  waifuName,
  baseElo,
  moodState,
  activeEvent,
  chatMessages,
  eventLog,
  disabled = false,
  onSendMessage,
  compact = false
}: ChatEventsPanelProps) {
  const [input, setInput] = useState('');
  const [subTab, setSubTab] = useState<'chat' | 'log'>('chat');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (subTab === 'chat' && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages.length, subTab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    onSendMessage(trimmed);
    setInput('');
  };

  const eloInfo = computeEffectiveElo(baseElo, moodState, activeEvent);

  return (
    <div className="flex flex-col flex-1 min-h-[260px] rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 overflow-hidden">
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
                  Nhắn tin, khiêu khích, năn nỉ, khen hoặc dùng{' '}
                  <span className="font-mono text-[#ede8de]">*hành động*</span> /{' '}
                  <span className="font-mono text-[#ede8de]">[hành động]</span> để tác động tâm lý & ELO của {waifuName.split(' ')[0]}.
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

          {/* Flat quick prompts + bottom composer */}
          <div className="shrink-0 border-t border-[#ebe4d6]/14 bg-[#171a20] px-2.5 py-2 space-y-1.5">
            <div className="flex items-center gap-1.5 overflow-x-auto custom-scroll pb-0.5">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSendMessage(chip.sample)}
                  className="ed-btn py-1 px-2 text-[10.5px] shrink-0"
                >
                  {chip.label}
                </button>
              ))}
              <span className="text-[10px] font-mono text-[#9a958b] whitespace-nowrap ml-1 shrink-0">
                *...* / [...]
              </span>
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
              <input
                type="text"
                value={input}
                disabled={disabled}
                onChange={(e) => setInput(e.target.value)}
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
