import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ChevronLeft,
  ChevronRight,
  SkipBack,
  SkipForward,
  Sparkles,
  X
} from 'lucide-react';
import type {
  BoardSkinConfig,
  MoveGrade,
  MoveReviewEntry,
  PieceColor,
  PiecePresetId
} from '../types/chess';
import {
  computeAccuracyPercent,
  computeGradeCounts,
  formatDeltaCp,
  formatEvalDisplay,
  MOVE_GRADE_META
} from '../utils/chessAi';
import { buildSquareTextureImage } from '../utils/waifuSystems';
import { ChessPieceSvg } from './ChessPieces';

interface GameReviewModalProps {
  entries: MoveReviewEntry[];
  waifuName: string;
  playerColor: PieceColor;
  skin: BoardSkinConfig;
  initialPly?: number;
  onClose: () => void;
}

type ReviewFilter = 'all' | 'bluff' | MoveGrade;

const FILTER_GRADES: Array<{ key: ReviewFilter; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'bluff', label: '🎭 Bluff' },
  { key: 'brilliant', label: '!! Thiên tài' },
  { key: 'great', label: '! Tuyệt vời' },
  { key: 'inaccuracy', label: '?! Chưa chuẩn' },
  { key: 'mistake', label: '? Sai lầm' },
  { key: 'blunder', label: '?? Blunder' }
];

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function sqToCoords(sq: string, flipped: boolean): { x: number; y: number } | null {
  if (sq.length !== 2) return null;
  const f = FILES.indexOf(sq[0]);
  const r = RANKS.indexOf(sq[1]);
  if (f < 0 || r < 0) return null;
  const col = flipped ? 7 - f : f;
  const row = flipped ? 7 - r : r;
  return { x: col + 0.5, y: row + 0.5 };
}

function sqToGrid(sq: string, flipped: boolean): { col: number; row: number } | null {
  if (sq.length !== 2) return null;
  const f = FILES.indexOf(sq[0]);
  const r = RANKS.indexOf(sq[1]);
  if (f < 0 || r < 0) return null;
  return { col: flipped ? 7 - f : f, row: flipped ? 7 - r : r };
}

function ReviewAnimatedPiece({
  color,
  type,
  piecePreset,
  customPieces,
  squareIsLight,
  slideDelta
}: {
  color: PieceColor;
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  piecePreset?: PiecePresetId;
  customPieces?: BoardSkinConfig['customPieces'];
  squareIsLight?: boolean;
  slideDelta: { dxPct: number; dyPct: number; key: string } | null;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const lastKeyRef = useRef<string>('');

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !slideDelta || lastKeyRef.current === slideDelta.key) return;
    lastKeyRef.current = slideDelta.key;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    if (typeof el.animate === 'function') {
      el.animate(
        [
          { transform: `translate3d(${slideDelta.dxPct}%, ${slideDelta.dyPct}%, 0)` },
          { transform: 'translate3d(0, 0, 0)' }
        ],
        {
          duration: 300,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        }
      );
    }
  }, [slideDelta]);

  return (
    <div
      ref={ref}
      className="relative z-10 w-[82%] h-[82%] flex items-center justify-center pointer-events-none will-change-transform"
    >
      <ChessPieceSvg
        color={color}
        type={type}
        piecePreset={piecePreset}
        customPieces={customPieces}
        squareIsLight={squareIsLight}
      />
    </div>
  );
}

export function GameReviewModal({
  entries,
  waifuName,
  playerColor,
  skin,
  initialPly,
  onClose
}: GameReviewModalProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(() => {
    if (entries.length === 0) return 0;
    if (initialPly !== undefined && initialPly >= 0 && initialPly < entries.length) {
      return initialPly;
    }
    return entries.length - 1;
  });
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const whiteAcc = useMemo(() => computeAccuracyPercent(entries, 'w'), [entries]);
  const blackAcc = useMemo(() => computeAccuracyPercent(entries, 'b'), [entries]);
  const gradeCounts = useMemo(() => computeGradeCounts(entries), [entries]);
  const bluffCount = useMemo(
    () => entries.filter((e) => Boolean(e.bluffInfo)).length,
    [entries]
  );

  const filteredEntries = useMemo(() => {
    if (filter === 'all') return entries;
    if (filter === 'bluff') return entries.filter((e) => Boolean(e.bluffInfo));
    return entries.filter((e) => e.grade === filter);
  }, [entries, filter]);

  const activeEntry = entries[selectedIndex] ?? null;
  const flipped = playerColor === 'b';

  const boardPieces = useMemo(() => {
    const chess = new Chess();
    if (activeEntry) {
      try {
        chess.load(activeEntry.fenAfter);
      } catch {
        // fallback start position
      }
    }
    return chess.board();
  }, [activeEntry]);

  // SVG Eval Chart calculations
  const chartWidth = 520;
  const chartHeight = 110;
  const evalPoints = useMemo(() => {
    if (entries.length === 0) return [];
    const step = entries.length === 1 ? chartWidth : (chartWidth - 20) / (entries.length - 1);
    return entries.map((e, idx) => {
      const clamped = Math.max(-1000, Math.min(1000, e.evalAfterWhiteCp));
      const norm = 0.5 - Math.tanh(clamped / 400) * 0.44; // 0 = white winning (+), 1 = black winning (-)
      return {
        x: entries.length === 1 ? chartWidth / 2 : 10 + idx * step,
        y: Math.max(8, Math.min(chartHeight - 8, norm * chartHeight)),
        entry: e,
        idx
      };
    });
  }, [entries]);

  const polyline = evalPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    evalPoints.length > 0
      ? `M ${evalPoints[0].x.toFixed(1)},${chartHeight / 2} L ${evalPoints
          .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' L ')} L ${evalPoints[evalPoints.length - 1].x.toFixed(1)},${chartHeight / 2} Z`
      : '';

  const fromCoords = activeEntry ? sqToCoords(activeEntry.from, flipped) : null;
  const toCoords = activeEntry ? sqToCoords(activeEntry.to, flipped) : null;
  const activeMeta = activeEntry ? MOVE_GRADE_META[activeEntry.grade] : null;

  const handleSelectFilter = (next: ReviewFilter) => {
    setFilter(next);
    if (next !== 'all') {
      const firstMatch = entries.findIndex((e) =>
        next === 'bluff' ? Boolean(e.bluffInfo) : e.grade === next
      );
      if (firstMatch >= 0) setSelectedIndex(firstMatch);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Xem lại ván đấu"
    >
      <div className="modal-animate w-full max-w-4xl max-h-[92vh] flex flex-col rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#ebe4d6]/14 bg-[#171a20]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-[#c8a96e] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#ede8de] truncate">
                Xem lại ván đấu (Game Review)
              </h2>
              <p className="text-[11px] text-[#9a958b] truncate">
                Đánh giá độ chính xác, biểu đồ Eval & lọc nước đi quan trọng trước {waifuName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng xem lại ván đấu"
            className="p-2 rounded-[6px] text-[#9a958b] hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-5 space-y-4">
          {/* Accuracy Cards */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-3 sm:px-4 py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <div className="min-w-0">
                <div className="text-[11px] text-[#9a958b] truncate">
                  Trắng {playerColor === 'w' ? '(Bạn)' : `(${waifuName.split(' ')[0]})`}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5 whitespace-nowrap">Độ chính xác</div>
              </div>
              <div className="font-mono text-xl sm:text-3xl font-bold text-white tabular-nums">
                {whiteAcc.toFixed(1)}%
              </div>
            </div>
            <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-3 sm:px-4 py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <div className="min-w-0">
                <div className="text-[11px] text-[#9a958b] truncate">
                  Đen {playerColor === 'b' ? '(Bạn)' : `(${waifuName.split(' ')[0]})`}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5 whitespace-nowrap">Độ chính xác</div>
              </div>
              <div className="font-mono text-xl sm:text-3xl font-bold text-[#c8a96e] tabular-nums">
                {blackAcc.toFixed(1)}%
              </div>
            </div>
          </div>

          {entries.length === 0 ? (
            <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-8 text-center text-sm text-[#9a958b]">
              Chưa có nước đi nào để phân tích. Hãy chơi vài nước rồi mở lại Xem lại ván nhé.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-[290px_1fr] gap-4">
              {/* Mini Board Preview */}
              <div className="space-y-2.5">
                <div className="relative aspect-square w-full max-w-[290px] mx-auto rounded-[6px] overflow-hidden border border-[#ebe4d6]/18 bg-[#171a20]">
                  <div
                    className="grid grid-cols-8 grid-rows-8 w-full h-full"
                    style={{
                      gap: (skin.squareGap ?? 0) > 0 ? `${Math.min(2, skin.squareGap ?? 0)}px` : undefined,
                      padding: (skin.squareGap ?? 0) > 0 ? `${Math.min(2, skin.squareGap ?? 0)}px` : undefined
                    }}
                  >
                    {Array.from({ length: 64 }).map((_, i) => {
                      const row = Math.floor(i / 8);
                      const col = i % 8;
                      const boardRow = flipped ? 7 - row : row;
                      const boardCol = flipped ? 7 - col : col;
                      const sqName = `${FILES[boardCol]}${RANKS[boardRow]}`;
                      const isLight = (boardRow + boardCol) % 2 === 0;
                      const piece = boardPieces[boardRow]?.[boardCol] ?? null;
                      const isHighlighted =
                        activeEntry && (activeEntry.from === sqName || activeEntry.to === sqName);
                      const isMoveDest = Boolean(activeEntry && activeEntry.to === sqName);
                      const fromG = activeEntry ? sqToGrid(activeEntry.from, flipped) : null;
                      const toG = activeEntry ? sqToGrid(activeEntry.to, flipped) : null;
                      const slideDelta =
                        isMoveDest && activeEntry && fromG && toG
                          ? {
                              dxPct: (fromG.col - toG.col) * 100,
                              dyPct: (fromG.row - toG.row) * 100,
                              key: `${activeEntry.ply}-${activeEntry.san}`
                            }
                          : null;
                      const sqImg = isLight ? skin.lightSquareImage : skin.darkSquareImage;
                      const tex = buildSquareTextureImage(skin.squareTexture, isLight);
                      const sqRadius = (skin.squareRadius ?? 0) > 0 ? `${Math.min(6, skin.squareRadius ?? 0)}px` : undefined;
                      const sqOpacity = typeof skin.squareOpacity === 'number' ? skin.squareOpacity : 1;

                      return (
                        <div
                          key={sqName}
                          className="relative flex items-center justify-center"
                          style={{
                            borderRadius: sqRadius,
                            zIndex: isMoveDest ? 15 : undefined
                          }}
                        >
                          {sqImg && (
                            <img
                              src={sqImg}
                              alt=""
                              aria-hidden="true"
                              referrerPolicy="no-referrer"
                              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                              style={{ borderRadius: sqRadius, opacity: sqOpacity }}
                            />
                          )}
                          <span
                            className="absolute inset-0 pointer-events-none"
                            style={{
                              borderRadius: sqRadius,
                              backgroundColor: isHighlighted
                                ? isLight
                                  ? skin.lastMoveLightColor || '#c8a96e'
                                  : skin.lastMoveDarkColor || '#a88743'
                                : isLight
                                  ? skin.lightSquare
                                  : skin.darkSquare,
                              backgroundImage: tex,
                              backgroundSize: skin.squareTexture === 'dots' ? '6px 6px' : undefined,
                              opacity: sqImg ? (skin.squareImageTint ?? 0.25) * sqOpacity : sqOpacity
                            }}
                          />
                          {piece && (
                            <ReviewAnimatedPiece
                              color={piece.color}
                              type={piece.type}
                              piecePreset={skin.piecePreset}
                              customPieces={skin.customPieces}
                              squareIsLight={isLight}
                              slideDelta={slideDelta}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Move arrow */}
                  {fromCoords && toCoords && activeMeta && (
                    <svg
                      viewBox="0 0 8 8"
                      className="absolute inset-0 w-full h-full pointer-events-none z-20"
                    >
                      <defs>
                        <marker
                          id="review-arrow-head"
                          markerWidth="3"
                          markerHeight="3"
                          refX="2.1"
                          refY="1.5"
                          orient="auto"
                        >
                          <path d="M0,0 L3,1.5 L0,3 Z" fill={activeMeta.colorHex} />
                        </marker>
                      </defs>
                      <line
                        x1={fromCoords.x}
                        y1={fromCoords.y}
                        x2={toCoords.x}
                        y2={toCoords.y}
                        stroke={activeMeta.colorHex}
                        strokeWidth="0.16"
                        strokeLinecap="round"
                        strokeOpacity="0.82"
                        markerEnd="url(#review-arrow-head)"
                      />
                    </svg>
                  )}
                </div>

                {/* Transport controls */}
                <div className="flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(0)}
                    disabled={selectedIndex <= 0}
                    aria-label="Nước đầu tiên"
                    className="p-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))}
                    disabled={selectedIndex <= 0}
                    aria-label="Nước trước"
                    className="p-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-xs text-slate-300 tabular-nums px-2 min-w-[66px] text-center">
                    {selectedIndex + 1}/{entries.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((i) => Math.min(entries.length - 1, i + 1))}
                    disabled={selectedIndex >= entries.length - 1}
                    aria-label="Nước tiếp"
                    className="p-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(entries.length - 1)}
                    disabled={selectedIndex >= entries.length - 1}
                    aria-label="Nước cuối cùng"
                    className="p-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                {/* Selected Move Detail */}
                {activeEntry && activeMeta && (
                  <div className="space-y-2">
                    <div className={`rounded-[6px] border px-3 py-2.5 text-xs space-y-1 ${activeMeta.badgeClass}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">
                          {activeEntry.moveNumber}
                          {activeEntry.mover === 'w' ? '.' : '...'} {activeEntry.san} ·{' '}
                          {activeMeta.symbol} {activeMeta.labelVi}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatDeltaCp(activeEntry.deltaCp)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] opacity-90">
                        <span>Eval: {formatEvalDisplay(activeEntry.evalAfterWhiteCp)}</span>
                        {activeEntry.bestMoveBefore && activeEntry.bestMoveBefore.san !== activeEntry.san && (
                          <span>Gợi ý tốt nhất: {activeEntry.bestMoveBefore.san}</span>
                        )}
                      </div>
                    </div>

                    {activeEntry.bluffInfo && (
                      <div
                        className={`rounded-[6px] border px-3 py-2.5 text-[11px] space-y-1 ${
                          activeEntry.bluffInfo.truthful
                            ? 'bg-emerald-950/35 border-emerald-400/40 text-emerald-100'
                            : 'bg-stone-950/45 border-amber-400/45 text-amber-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold">
                          <span>
                            {activeEntry.bluffInfo.truthful
                              ? '🎯 Nói thật'
                              : '🎭 Bluff thật'}
                          </span>
                          <span className="opacity-85">
                            Mục tiêu nói: {activeEntry.bluffInfo.announcedLabel}
                          </span>
                        </div>
                        <p className="italic opacity-95">“{activeEntry.bluffInfo.line}”</p>
                        <div className="text-[10.5px] opacity-80">
                          Nước thực tế:{' '}
                          <strong className="font-mono text-white">
                            {activeEntry.bluffInfo.actualMoveSan}
                          </strong>{' '}
                          —{' '}
                          {activeEntry.bluffInfo.truthful
                            ? 'đúng hướng đe dọa đã cảnh báo.'
                            : 'tung hỏa mù đánh lạc hướng!'}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column: Eval Graph + Filters + Move List */}
              <div className="flex flex-col gap-3 min-w-0">
                {/* Clickable SVG Eval Graph */}
                <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-200">
                      Biểu đồ lợi thế (nhấn điểm bất kỳ để nhảy tới nước đi)
                    </span>
                    <span className="font-mono text-[#c8a96e]">
                      {activeEntry ? formatEvalDisplay(activeEntry.evalAfterWhiteCp) : '0.0'}
                    </span>
                  </div>
                  <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    className="w-full h-[108px] rounded-[6px] bg-[#111317] border border-[#ebe4d6]/12"
                    role="img"
                    aria-label="Biểu đồ đánh giá ván đấu"
                  >
                    <line
                      x1="0"
                      y1={chartHeight / 2}
                      x2={chartWidth}
                      y2={chartHeight / 2}
                      stroke="rgba(255,255,255,0.16)"
                      strokeDasharray="4 4"
                    />
                    {areaPath && <path d={areaPath} fill="rgba(124,106,246,0.22)" />}
                    {polyline && (
                      <polyline
                        fill="none"
                        stroke="#c8a96e"
                        strokeWidth="2"
                        strokeLinejoin="round"
                        points={polyline}
                      />
                    )}
                    {evalPoints.map((pt) => {
                      const isSel = pt.idx === selectedIndex;
                      const dotColor = MOVE_GRADE_META[pt.entry.grade].colorHex;
                      return (
                        <circle
                          key={pt.idx}
                          cx={pt.x}
                          cy={pt.y}
                          r={isSel ? 5.5 : pt.entry.grade === 'blunder' || pt.entry.grade === 'brilliant' ? 4 : 2.8}
                          fill={isSel ? '#ffffff' : dotColor}
                          stroke={isSel ? '#c8a96e' : '#111317'}
                          strokeWidth={isSel ? 2 : 1}
                          className="cursor-pointer"
                          onClick={() => setSelectedIndex(pt.idx)}
                        >
                          <title>{`${pt.entry.moveNumber}${pt.entry.mover === 'w' ? '.' : '...'} ${pt.entry.san} (${MOVE_GRADE_META[pt.entry.grade].labelVi})`}</title>
                        </circle>
                      );
                    })}
                  </svg>
                </div>

                {/* Quick Filter Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {FILTER_GRADES.map((f) => {
                    const count =
                      f.key === 'all'
                        ? entries.length
                        : f.key === 'bluff'
                          ? bluffCount
                          : gradeCounts[f.key];
                    const active = filter === f.key;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => handleSelectFilter(f.key)}
                        className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#c8a96e] border-[#c8a96e] text-[#111317] font-semibold'
                            : 'bg-[#111317] border-[#ebe4d6]/14 text-slate-300 hover:border-[#ebe4d6]/28'
                        }`}
                      >
                        {f.label} <span className="font-mono opacity-80">({count})</span>
                      </button>
                    );
                  })}
                </div>

                {/* Filtered Moves List */}
                <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 max-h-[220px] overflow-y-auto custom-scroll divide-y divide-white/[0.05]">
                  {filteredEntries.length === 0 ? (
                    <div className="p-4 text-center text-xs text-[#9a958b]">
                      Không có nước đi nào thuộc loại này.
                    </div>
                  ) : (
                    filteredEntries.map((entry) => {
                      const idx = entries.indexOf(entry);
                      const meta = MOVE_GRADE_META[entry.grade];
                      const active = idx === selectedIndex;
                      return (
                        <button
                          key={entry.ply}
                          type="button"
                          onClick={() => setSelectedIndex(idx)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            active ? 'bg-[#c8a96e]/22 text-white' : 'hover:bg-white/[0.04] text-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                            <span className="font-mono text-[#9a958b] w-9 shrink-0">
                              {entry.moveNumber}
                              {entry.mover === 'w' ? '.' : '...'}
                            </span>
                            <span className="font-mono font-semibold">{entry.san}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${meta.badgeClass}`}>
                              {meta.symbol} {meta.labelVi}
                            </span>
                            {entry.bluffInfo && (
                              <span
                                className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${
                                  entry.bluffInfo.truthful
                                    ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                                    : 'bg-stone-500/25 border-amber-400/50 text-amber-200'
                                }`}
                              >
                                {entry.bluffInfo.truthful ? '🎯 Nói thật' : '🎭 Bluff thật'}
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[11px] text-slate-300 tabular-nums shrink-0">
                            {formatEvalDisplay(entry.evalAfterWhiteCp)}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
