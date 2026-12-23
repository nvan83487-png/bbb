import { useEffect, useMemo, useRef } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Compass,
  FastForward,
  History,
  Square
} from 'lucide-react';
import type {
  AiPaceMode,
  BestMoveHint,
  EngineStatusInfo,
  MoveAnalysis,
  MoveGrade,
  MoveRecord
} from '../types/chess';
import {
  computeGradeCounts,
  formatDeltaCp,
  formatEvalDisplay,
  MOVE_GRADE_META,
  MOVE_GRADE_ORDER
} from '../utils/chessAi';

interface AnalysisPanelProps {
  analysisEnabled: boolean;
  hintEnabled: boolean;
  onToggleAnalysis: () => void;
  onToggleHint: () => void;
  analysisDepth: number;
  onChangeAnalysisDepth: (depth: number) => void;
  engineStatus: EngineStatusInfo;
  effectiveElo: number;
  lastAnalysis: MoveAnalysis | null;
  evalWhiteCp: number;
  bestMoveHint: BestMoveHint | null;
  moveRecords: MoveRecord[];
  isThinking: boolean;
  thinkingLabel?: string;
  aiPaceMode: AiPaceMode;
  onChangeAiPaceMode: (mode: AiPaceMode) => void;
  onSkipWait?: () => void;
  onCancelAi?: () => void;
  onOpenReview?: () => void;
  compact?: boolean;
}

function MiniSwitch({
  checked,
  label,
  ariaLabel,
  onClick
}: {
  checked: boolean;
  label: string;
  ariaLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9a958b] hover:text-[#ede8de] cursor-pointer select-none px-1 py-0.5 whitespace-nowrap shrink-0"
    >
      <span>{label}</span>
      <span
        className={`relative inline-flex h-[16px] w-[28px] shrink-0 rounded-[4px] border transition-colors ${
          checked
            ? 'bg-[#c8a96e] border-[#c8a96e]'
            : 'bg-[#111317] border-[#ebe4d6]/25'
        }`}
      >
        <span
          className={`inline-block h-[10px] w-[10px] rounded-[2px] transform transition-transform mt-[2px] ${
            checked ? 'translate-x-[14px] bg-[#111317]' : 'translate-x-[2px] bg-[#9a958b]'
          }`}
        />
      </span>
    </button>
  );
}

const DEPTH_LABELS: Array<{ val: number; label: string }> = [
  { val: 1, label: 'Nhanh' },
  { val: 2, label: 'Chuẩn' },
  { val: 3, label: 'Sâu' }
];

const PACE_LABELS: Array<{ id: AiPaceMode; label: string }> = [
  { id: 'slow', label: 'Chậm' },
  { id: 'normal', label: 'Vừa' },
  { id: 'fast', label: 'Nhanh' }
];

export function AnalysisPanel({
  analysisEnabled,
  hintEnabled,
  onToggleAnalysis,
  onToggleHint,
  analysisDepth,
  onChangeAnalysisDepth,
  engineStatus,
  effectiveElo,
  lastAnalysis,
  evalWhiteCp,
  bestMoveHint,
  moveRecords,
  isThinking,
  thinkingLabel,
  aiPaceMode,
  onChangeAiPaceMode,
  onSkipWait,
  onCancelAi,
  onOpenReview,
  compact = false
}: AnalysisPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [moveRecords.length, moveRecords[moveRecords.length - 1]?.black]);

  const gradeMeta = lastAnalysis ? MOVE_GRADE_META[lastAnalysis.grade] : null;

  const summaryCounts = useMemo(() => {
    const allGrades: Array<{ grade?: MoveGrade }> = [];
    for (const r of moveRecords) {
      if (r.whiteGrade) allGrades.push({ grade: r.whiteGrade });
      if (r.blackGrade) allGrades.push({ grade: r.blackGrade });
    }
    return computeGradeCounts(allGrades);
  }, [moveRecords]);

  const hasAnyGrades = MOVE_GRADE_ORDER.some((g) => summaryCounts[g] > 0);
  const showFallbackHighEloWarn =
    engineStatus.source === 'fallback' && effectiveElo >= 2800;

  return (
    <div className="flex flex-col flex-1 min-h-0 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 overflow-hidden">
      {/* Dual Independent Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[#ebe4d6]/14">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-medium text-[#ede8de] whitespace-nowrap">
            PGN & Đánh giá
          </span>
          {analysisEnabled && (
            <span className="font-mono text-[11px] text-[#c8a96e] tabular-nums whitespace-nowrap">
              {formatEvalDisplay(evalWhiteCp)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <MiniSwitch
            checked={analysisEnabled}
            label="Phân tích"
            ariaLabel="Bật hoặc tắt chế độ phân tích"
            onClick={onToggleAnalysis}
          />
          <MiniSwitch
            checked={hintEnabled}
            label="Gợi ý"
            ariaLabel="Bật hoặc tắt gợi ý nước đi tốt nhất"
            onClick={onToggleHint}
          />
        </div>
      </div>

      {/* Engine Status & Action Line (unboxed text + flat buttons) */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 py-1.5 border-b border-[#ebe4d6]/10 text-[10.5px]">
        <span
          className="text-[#9a958b] whitespace-nowrap"
          title={engineStatus.detail}
        >
          Engine:{' '}
          <span className={engineStatus.source === 'stockfish' ? 'text-[#96bda2]' : 'text-[#c8a96e]'}>
            {engineStatus.label}
          </span>
        </span>

        <div className="flex items-center gap-2">
          {isThinking && onSkipWait && (
            <button
              type="button"
              onClick={onSkipWait}
              className="inline-flex items-center gap-1 text-[#c8a96e] hover:text-[#ede8de] underline underline-offset-2 font-medium cursor-pointer whitespace-nowrap"
              title="Bỏ qua thời gian suy nghĩ còn lại của AI"
            >
              <FastForward className="w-2.5 h-2.5" />
              Bỏ qua chờ
            </button>
          )}
          {isThinking && onCancelAi && (
            <button
              type="button"
              onClick={onCancelAi}
              className="inline-flex items-center gap-1 text-[#e0a29e] hover:text-[#ede8de] underline underline-offset-2 font-medium cursor-pointer whitespace-nowrap"
              title="Hủy lượt tính toán của AI"
            >
              <Square className="w-2.5 h-2.5 fill-current" />
              Hủy AI
            </button>
          )}
          {onOpenReview && moveRecords.length > 0 && (
            <button
              type="button"
              onClick={onOpenReview}
              className="inline-flex items-center gap-1 text-[#c8a96e] hover:text-[#ede8de] underline underline-offset-2 font-medium cursor-pointer whitespace-nowrap"
            >
              <History className="w-3 h-3" />
              Xem lại ván
            </button>
          )}
        </div>
      </div>

      {/* AI Pacing Strip (flat text buttons with active underline) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b border-[#ebe4d6]/10 text-[10.5px]">
        <span className="text-[#9a958b] truncate">
          {isThinking ? thinkingLabel || 'Đang cân nhắc…' : 'Nhịp đi AI'}
        </span>
        <div className="inline-flex items-center gap-2.5 shrink-0">
          {PACE_LABELS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onChangeAiPaceMode(p.id)}
              className={`pb-0.5 text-[10.5px] font-medium border-b cursor-pointer transition-colors whitespace-nowrap ${
                aiPaceMode === p.id
                  ? 'text-[#ede8de] border-[#c8a96e]'
                  : 'text-[#9a958b] border-transparent hover:text-[#ede8de]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {showFallbackHighEloWarn && (
        <div className="flex items-start gap-1.5 px-3 py-1.5 bg-[#171a20] border-b border-[#c8a96e]/25 text-[10.5px] leading-snug text-[#d8bc85]">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span className="tabular-nums">
            JS Fallback ở Elo {effectiveElo} — sức cờ thấp hơn Stockfish Worker thật.
          </span>
        </div>
      )}

      {/* Analysis & Hint Readouts */}
      {(analysisEnabled || hintEnabled) && (
        <div className="px-3 py-2 border-b border-[#ebe4d6]/12 space-y-1.5 bg-[#171a20]/60">
          {analysisEnabled && (
            <>
              <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="text-[#9a958b]">Độ sâu phân tích</span>
                <div className="inline-flex items-center gap-2.5">
                  {DEPTH_LABELS.map((d) => (
                    <button
                      key={d.val}
                      type="button"
                      onClick={() => onChangeAnalysisDepth(d.val)}
                      className={`pb-0.5 text-[10.5px] font-medium border-b cursor-pointer transition-colors whitespace-nowrap ${
                        analysisDepth === d.val
                          ? 'text-[#ede8de] border-[#c8a96e]'
                          : 'text-[#9a958b] border-transparent hover:text-[#ede8de]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {lastAnalysis && gradeMeta ? (
                <div className="flex items-center justify-between gap-2 border-t border-[#ebe4d6]/10 pt-1.5 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`font-mono font-semibold shrink-0 ${gradeMeta.textClass}`}>
                      {gradeMeta.symbol}
                    </span>
                    <span className="font-medium text-[#ede8de] whitespace-nowrap">
                      {gradeMeta.labelVi}
                    </span>
                    <span className="font-mono text-[11px] text-[#9a958b] truncate tabular-nums">
                      {lastAnalysis.mover === 'w' ? 'Trắng' : 'Đen'} {lastAnalysis.san}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[#c8a96e] tabular-nums shrink-0">
                    {formatDeltaCp(lastAnalysis.deltaCp)}
                  </span>
                </div>
              ) : (
                <div className="text-[11px] text-[#9a958b]">
                  {moveRecords.length === 0
                    ? 'Đi nước đầu tiên để xem đánh giá chi tiết.'
                    : 'Đi nước tiếp theo để xem đánh giá chi tiết.'}
                </div>
              )}

              {hasAnyGrades && (
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 pt-0.5 text-[10px] font-mono tabular-nums text-[#9a958b]">
                  {MOVE_GRADE_ORDER.filter((g) => summaryCounts[g] > 0).map((g) => {
                    const m = MOVE_GRADE_META[g];
                    return (
                      <span
                        key={g}
                        title={`${m.labelVi}: ${summaryCounts[g]}`}
                        className="inline-flex items-center gap-0.5"
                      >
                        {g === 'book' ? (
                          <BookOpen className={`w-2.5 h-2.5 ${m.textClass}`} />
                        ) : (
                          <span className={m.textClass}>{m.symbol}</span>
                        )}
                        <span className="text-[#ede8de]">{summaryCounts[g]}</span>
                      </span>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {hintEnabled && (
            <div className="flex items-center justify-between gap-2 text-[11.5px] pt-0.5">
              <span className="flex items-center gap-1.5 text-[#9a958b]">
                <Compass className="w-3.5 h-3.5 text-[#c8a96e] shrink-0" />
                Gợi ý tốt nhất
              </span>
              <span className="font-mono text-[11.5px] font-medium text-[#ede8de] tabular-nums">
                {isThinking
                  ? '…'
                  : bestMoveHint
                    ? `${bestMoveHint.san} (${bestMoveHint.from}→${bestMoveHint.to})`
                    : '—'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 2-Column Editorial PGN Ledger */}
      <div
        ref={scrollRef}
        className={`flex-1 overflow-y-auto custom-scroll ${
          compact ? 'max-h-[175px]' : 'min-h-[120px]'
        }`}
      >
        {moveRecords.length === 0 ? (
          <div className="h-full min-h-[82px] flex items-center justify-center px-4 py-4 text-center text-xs text-[#9a958b]">
            Chưa có nước đi nào. Chạm vào quân cờ để bắt đầu.
          </div>
        ) : (
          <table className="w-full text-xs border-collapse">
            <thead className="sticky top-0 bg-[#171a20] border-b border-[#ebe4d6]/14 text-[10.5px] text-[#9a958b]">
              <tr>
                <th className="w-9 py-1.5 pl-3 pr-1 text-left font-normal font-mono">#</th>
                <th className="py-1.5 px-2 text-left font-medium">Trắng</th>
                <th className="py-1.5 px-2 text-left font-medium">Đen</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums divide-y divide-[#ebe4d6]/[0.06]">
              {moveRecords.map((rec) => {
                const wMeta = rec.whiteGrade ? MOVE_GRADE_META[rec.whiteGrade] : null;
                const bMeta = rec.blackGrade ? MOVE_GRADE_META[rec.blackGrade] : null;
                return (
                  <tr key={rec.moveNumber} className="hover:bg-[#ebe4d6]/[0.03]">
                    <td className="py-1.5 pl-3 pr-1 text-[#9a958b]">{rec.moveNumber}.</td>
                    <td className="py-1.5 px-2 text-[#ede8de]">
                      <span className="inline-flex items-center gap-1">
                        <span>{rec.white ?? ''}</span>
                        {analysisEnabled && wMeta && (
                          <span
                            title={wMeta.labelVi}
                            className={`text-[10px] font-semibold ${wMeta.textClass}`}
                          >
                            {wMeta.symbol}
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-1.5 px-2 text-[#ede8de]/85">
                      <span className="inline-flex items-center gap-1">
                        <span>{rec.black ?? ''}</span>
                        {analysisEnabled && bMeta && (
                          <span
                            title={bMeta.labelVi}
                            className={`text-[10px] font-semibold ${bMeta.textClass}`}
                          >
                            {bMeta.symbol}
                          </span>
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
