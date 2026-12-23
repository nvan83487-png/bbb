import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Chess, Square } from 'chess.js';
import type {
  BestMoveHint,
  BoardSkinConfig,
  PieceCode,
  PieceColor,
  PiecePresetId,
  PieceSymbol
} from '../types/chess';
import {
  buildSquareTextureImage,
  getAutoContrastColor,
  hexToRgba
} from '../utils/waifuSystems';
import { ChessPieceSvg } from './ChessPieces';

export interface SlidingMoveState {
  from: string;
  to: string;
  key: number;
  durationMs: number;
}

interface ChessBoardProps {
  chess: Chess;
  fen: string;
  selectedSquare: Square | null;
  legalTargets: Set<string>;
  lastMove: { from: string; to: string } | null;
  bestMoveHint: BestMoveHint | null;
  showHintArrow: boolean;
  skin: BoardSkinConfig;
  flipped: boolean;
  disabled: boolean;
  slidingMove?: SlidingMoveState | null;
  onSquareClick: (square: Square) => void;
  onSquareDrop: (from: Square, to: Square) => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function squareCenterCoords(sq: string, flipped: boolean): { x: number; y: number } | null {
  if (sq.length !== 2) return null;
  const fileIdx = FILES.indexOf(sq[0]);
  const rankIdx = RANKS.indexOf(sq[1]);
  if (fileIdx === -1 || rankIdx === -1) return null;
  const col = flipped ? 7 - fileIdx : fileIdx;
  const row = flipped ? 7 - rankIdx : rankIdx;
  return {
    x: col + 0.5,
    y: row + 0.5
  };
}

function squareGridPos(sq: string, flipped: boolean): { col: number; row: number } | null {
  if (sq.length !== 2) return null;
  const fileIdx = FILES.indexOf(sq[0]);
  const rankIdx = RANKS.indexOf(sq[1]);
  if (fileIdx === -1 || rankIdx === -1) return null;
  return {
    col: flipped ? 7 - fileIdx : fileIdx,
    row: flipped ? 7 - rankIdx : rankIdx
  };
}

interface AnimatedPieceProps {
  piece: { color: PieceColor; type: PieceSymbol };
  piecePreset?: PiecePresetId;
  customPieces?: Partial<Record<PieceCode, string>>;
  squareIsLight?: boolean;
  slideDelta: { dxPct: number; dyPct: number; durationMs: number; key: number } | null;
  isSelected: boolean;
  disabled: boolean;
  onDragStart: (e: React.DragEvent<HTMLSpanElement>) => void;
  onDragEnd: () => void;
}

function AnimatedPiece({
  piece,
  piecePreset,
  customPieces,
  squareIsLight,
  slideDelta,
  isSelected,
  disabled,
  onDragStart,
  onDragEnd
}: AnimatedPieceProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const lastAnimKeyRef = useRef<number>(-1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !slideDelta) return;
    if (lastAnimKeyRef.current === slideDelta.key) return;
    lastAnimKeyRef.current = slideDelta.key;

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
          duration: Math.max(180, slideDelta.durationMs),
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'none'
        }
      );
    }
  }, [slideDelta]);

  return (
    <span
      ref={ref}
      draggable={!disabled}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`relative z-10 w-full h-full flex items-center justify-center transition-transform duration-150 ${
        slideDelta ? 'will-change-transform' : ''
      } ${isSelected ? 'scale-[1.06]' : 'hover:scale-[1.03]'}`}
    >
      <ChessPieceSvg
        color={piece.color}
        type={piece.type}
        piecePreset={piecePreset}
        customPieces={customPieces}
        squareIsLight={squareIsLight}
      />
    </span>
  );
}

export function ChessBoard({
  chess,
  fen,
  selectedSquare,
  legalTargets,
  lastMove,
  bestMoveHint,
  showHintArrow,
  skin,
  flipped,
  disabled,
  slidingMove,
  onSquareClick,
  onSquareDrop
}: ChessBoardProps) {
  const [dragFrom, setDragFrom] = useState<Square | null>(null);
  const [dragOver, setDragOver] = useState<Square | null>(null);
  const [activeSlideKey, setActiveSlideKey] = useState<number | null>(null);

  useEffect(() => {
    if (!slidingMove) {
      setActiveSlideKey(null);
      return;
    }
    setActiveSlideKey(slidingMove.key);
    const t = window.setTimeout(() => {
      setActiveSlideKey((cur) => (cur === slidingMove.key ? null : cur));
    }, Math.max(180, slidingMove.durationMs) + 40);
    return () => window.clearTimeout(t);
  }, [slidingMove]);

  void fen;
  const board = chess.board();
  const inCheck = chess.inCheck();
  const turn = chess.turn();

  let checkedKingSq: string | null = null;
  if (inCheck) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type === 'k' && piece.color === turn) {
          checkedKingSq = `${FILES[c]}${RANKS[r]}`;
        }
      }
    }
  }

  const displayRows = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const displayCols = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  const hasBgImage = Boolean(skin.boardImage);
  const userSquareOpacity = typeof skin.squareOpacity === 'number' ? skin.squareOpacity : 1;
  const bgBlendFactor = hasBgImage ? Math.max(0.18, 1 - skin.boardImageOpacity * 0.72) : 1;
  const squareAlpha = Math.max(0, Math.min(1, userSquareOpacity * bgBlendFactor));
  const squareRadius = Math.max(0, Math.min(10, skin.squareRadius ?? 0));
  const squareGap = Math.max(0, Math.min(4, skin.squareGap ?? 0));
  const squareTexture = skin.squareTexture ?? 'flat';
  const coordMode = skin.coordMode ?? 'inside';
  const hasLightImg = Boolean(skin.lightSquareImage);
  const hasDarkImg = Boolean(skin.darkSquareImage);
  const squareImageTint = Math.max(0, Math.min(1, skin.squareImageTint ?? 0.25));

  const lightTex = buildSquareTextureImage(squareTexture, true);
  const darkTex = buildSquareTextureImage(squareTexture, false);
  const customCoordColor = skin.coordColor?.trim() || '';
  const autoLightCoord = getAutoContrastColor(skin.lightSquare, 'rgba(20,26,40,0.82)', 'rgba(245,246,250,0.88)');
  const autoDarkCoord = getAutoContrastColor(skin.darkSquare, 'rgba(20,26,40,0.82)', 'rgba(245,246,250,0.88)');
  const outsideCoordColor = customCoordColor || 'rgba(226,232,240,0.72)';

  // Arrow geometry in 0..8 SVG viewBox
  const arrowFrom =
    showHintArrow && bestMoveHint ? squareCenterCoords(bestMoveHint.from, flipped) : null;
  const arrowTo =
    showHintArrow && bestMoveHint ? squareCenterCoords(bestMoveHint.to, flipped) : null;

  let arrowEnd = arrowTo;
  if (arrowFrom && arrowTo) {
    const dx = arrowTo.x - arrowFrom.x;
    const dy = arrowTo.y - arrowFrom.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.2) {
      const shorten = 0.22;
      arrowEnd = {
        x: arrowTo.x - (dx / dist) * shorten,
        y: arrowTo.y - (dy / dist) * shorten
      };
    }
  }

  const boardRadius = skin.boardRadius ?? 12;
  const boardBorderWidth = skin.boardBorderWidth ?? 1;
  const boardBorderColor = skin.boardBorderColor ?? 'rgba(255,255,255,0.15)';
  const hasBoardBorderImg = Boolean(skin.boardBorderImage);
  const lastMoveLightHex = skin.lastMoveLightColor || '#d8b36a';
  const lastMoveDarkHex = skin.lastMoveDarkColor || '#b89448';
  const selectedHex = skin.selectedSquareColor || '#c8a96e';
  const checkHex = skin.checkSquareColor || '#e11d48';
  const hintHex = skin.legalHintColor || '#d8b36a';

  // Compute slide offset for moving piece (in destination square percent coordinates)
  let slideFromPos: { col: number; row: number } | null = null;
  let slideToPos: { col: number; row: number } | null = null;
  if (slidingMove && activeSlideKey === slidingMove.key) {
    slideFromPos = squareGridPos(slidingMove.from, flipped);
    slideToPos = squareGridPos(slidingMove.to, flipped);
  }
  const boardLocked = disabled || activeSlideKey !== null;
  const isFrosted = squareOpacityLooksFrosted(userSquareOpacity);

  const fileLabelsOrdered = flipped ? [...FILES].reverse() : FILES;
  const rankLabelsOrdered = flipped ? [...RANKS].reverse() : RANKS;

  const boardInner = (
    <div
      className="relative aspect-square w-full max-w-full shadow-[0_18px_45px_rgba(0,0,0,0.52)] select-none touch-manipulation overscroll-none overflow-hidden"
      style={{
        borderRadius: `${boardRadius}px`,
        border: boardBorderWidth > 0 ? `${boardBorderWidth}px solid ${boardBorderColor}` : 'none',
        backgroundColor: hasBgImage || isFrosted ? 'rgba(19, 24, 38, 0.38)' : '#1B2135',
        backdropFilter: isFrosted ? 'blur(8px)' : undefined
      }}
      data-testid="chess-board"
      role="grid"
      aria-label="Bàn cờ vua"
    >
      {/* Optional custom board background image (uses <img> to preserve GIF animation) */}
      {hasBgImage && (
        <img
          src={skin.boardImage}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}

      {/* Optional custom board border image overlay (PNG/SVG/GIF frame) */}
      {hasBoardBorderImg && (
        <img
          src={skin.boardBorderImage}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-fill pointer-events-none z-[25]"
        />
      )}

      <div
        className="relative grid grid-cols-8 grid-rows-8 w-full h-full touch-manipulation"
        style={{
          gap: squareGap > 0 ? `${squareGap}px` : undefined,
          padding: squareGap > 0 ? `${squareGap}px` : undefined
        }}
      >
        {displayRows.map((rowIdx, vr) =>
          displayCols.map((colIdx, vc) => {
            const file = FILES[colIdx];
            const rank = RANKS[rowIdx];
            const sq = `${file}${rank}` as Square;
            const piece = board[rowIdx][colIdx];

            const isLight = (rowIdx + colIdx) % 2 === 0;
            const isSelected = selectedSquare === sq;
            const isLastMove = lastMove?.from === sq || lastMove?.to === sq;
            const isLegalTarget = legalTargets.has(sq);
            const isKingInCheck = checkedKingSq === sq;
            const isDragHover = dragOver === sq && dragFrom !== sq;
            const isSlideDest = Boolean(
              slidingMove &&
                activeSlideKey === slidingMove.key &&
                slidingMove.to === sq &&
                slideFromPos &&
                slideToPos
            );

            const showFileLabel = coordMode === 'inside' && vr === 7;
            const showRankLabel = coordMode === 'inside' && vc === 0;
            const baseColor = isLight ? skin.lightSquare : skin.darkSquare;
            const sqImg = isLight ? skin.lightSquareImage : skin.darkSquareImage;
            const hasSqImg = Boolean(isLight ? hasLightImg : hasDarkImg);
            const texBg = isLight ? lightTex : darkTex;
            const sqBorderRadius = squareRadius > 0 ? `${squareRadius}px` : undefined;

            const slideDelta =
              isSlideDest && slidingMove && slideFromPos && slideToPos
                ? {
                    // Compensate subtly for gap if any (approx percent of square box)
                    dxPct: (slideFromPos.col - slideToPos.col) * 100,
                    dyPct: (slideFromPos.row - slideToPos.row) * 100,
                    durationMs: slidingMove.durationMs,
                    key: slidingMove.key
                  }
                : null;

            return (
              <button
                key={sq}
                type="button"
                role="gridcell"
                data-square={sq}
                aria-label={
                  piece
                    ? `Ô ${sq} có ${piece.color === 'w' ? 'quân Trắng' : 'quân Đen'} ${piece.type}`
                    : `Ô ${sq} trống`
                }
                disabled={boardLocked}
                onClick={() => onSquareClick(sq)}
                style={{
                  touchAction: 'manipulation',
                  borderRadius: sqBorderRadius,
                  zIndex: isSlideDest ? 35 : undefined
                }}
                onDragOver={(e) => {
                  if (boardLocked) return;
                  e.preventDefault();
                  setDragOver(sq);
                }}
                onDragLeave={() => {
                  if (dragOver === sq) setDragOver(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const from = (e.dataTransfer.getData('text/plain') || dragFrom) as Square | null;
                  setDragOver(null);
                  setDragFrom(null);
                  if (from && from !== sq && !boardLocked) {
                    onSquareDrop(from, sq);
                  }
                }}
                className={`relative flex items-center justify-center p-[6%] transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D8B36A] ${
                  !boardLocked ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                {/* Optional square image/GIF layer */}
                {hasSqImg && sqImg && (
                  <img
                    src={sqImg}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{
                      borderRadius: sqBorderRadius,
                      opacity: userSquareOpacity
                    }}
                  />
                )}

                {/* Square base color + lightweight CSS texture */}
                <span
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    borderRadius: sqBorderRadius,
                    backgroundColor: baseColor,
                    backgroundImage: texBg,
                    backgroundSize: squareTexture === 'dots' ? '8px 8px' : undefined,
                    opacity: hasSqImg ? squareImageTint * userSquareOpacity : squareAlpha
                  }}
                />

                {/* Last move tint */}
                {isLastMove && !isSelected && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      borderRadius: sqBorderRadius,
                      backgroundColor: isLight ? lastMoveLightHex : lastMoveDarkHex,
                      opacity: isLight ? 0.52 : 0.46
                    }}
                  />
                )}

                {/* Selected square highlight */}
                {isSelected && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      borderRadius: sqBorderRadius,
                      backgroundColor: selectedHex,
                      opacity: 0.56
                    }}
                  />
                )}

                {/* Drag hover outline */}
                {isDragHover && (
                  <span
                    className="absolute inset-0 pointer-events-none border-2 border-[#D8B36A]/80"
                    style={{ borderRadius: sqBorderRadius }}
                  />
                )}

                {/* King in check radial glow */}
                {isKingInCheck && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      borderRadius: sqBorderRadius,
                      background: `radial-gradient(circle, ${hexToRgba(checkHex, 0.92)} 0%, ${hexToRgba(checkHex, 0.6)} 56%, ${hexToRgba(checkHex, 0)} 100%)`
                    }}
                  />
                )}

                {/* Coordinates (inside mode) */}
                {showRankLabel && (
                  <span
                    className="absolute top-0.5 left-1 text-[9px] sm:text-[10px] font-mono font-semibold leading-none pointer-events-none z-10"
                    style={{
                      color: customCoordColor || (isLight ? autoLightCoord : autoDarkCoord),
                      textShadow: hasBgImage || hasSqImg ? '0 1px 2px rgba(0,0,0,0.72)' : undefined
                    }}
                  >
                    {rank}
                  </span>
                )}
                {showFileLabel && (
                  <span
                    className="absolute bottom-0.5 right-1 text-[9px] sm:text-[10px] font-mono font-semibold leading-none pointer-events-none z-10"
                    style={{
                      color: customCoordColor || (isLight ? autoLightCoord : autoDarkCoord),
                      textShadow: hasBgImage || hasSqImg ? '0 1px 2px rgba(0,0,0,0.72)' : undefined
                    }}
                  >
                    {file}
                  </span>
                )}

                {/* Chess Piece (GIF-safe WAAPI FLIP translate3d animation) */}
                {piece && (
                  <AnimatedPiece
                    piece={piece}
                    piecePreset={skin.piecePreset}
                    customPieces={skin.customPieces}
                    squareIsLight={isLight}
                    slideDelta={slideDelta}
                    isSelected={isSelected}
                    disabled={boardLocked}
                    onDragStart={(e) => {
                      if (boardLocked) return;
                      setDragFrom(sq);
                      e.dataTransfer.setData('text/plain', sq);
                      e.dataTransfer.effectAllowed = 'move';
                      onSquareClick(sq);
                    }}
                    onDragEnd={() => {
                      setDragFrom(null);
                      setDragOver(null);
                    }}
                  />
                )}

                {/* Legal move dot / capture ring */}
                {isLegalTarget && !piece && (
                  <span
                    className="relative z-20 w-[28%] h-[28%] rounded-full pointer-events-none"
                    style={{
                      backgroundColor: hexToRgba(hintHex, isLight ? 0.56 : 0.65)
                    }}
                  />
                )}
                {isLegalTarget && piece && (
                  <span
                    className="absolute inset-[6%] z-20 rounded-full pointer-events-none border-[3.5px] sm:border-[4.5px]"
                    style={{
                      borderColor: hexToRgba(hintHex, 0.9)
                    }}
                  />
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Best-Move Suggestion Arrow Overlay */}
      {arrowFrom && arrowEnd && (
        <svg
          viewBox="0 0 8 8"
          className="absolute inset-0 w-full h-full pointer-events-none z-30"
          aria-hidden="true"
          data-testid="hint-arrow"
        >
          <defs>
            <marker
              id="best-move-arrowhead"
              markerWidth="3.2"
              markerHeight="3.2"
              refX="2.1"
              refY="1.6"
              orient="auto"
            >
              <polygon points="0 0, 3.2 1.6, 0 3.2" fill="rgba(52, 211, 153, 0.92)" />
            </marker>
          </defs>
          <line
            x1={arrowFrom.x}
            y1={arrowFrom.y}
            x2={arrowEnd.x}
            y2={arrowEnd.y}
            stroke="rgba(52, 211, 153, 0.86)"
            strokeWidth="0.16"
            strokeLinecap="round"
            markerEnd="url(#best-move-arrowhead)"
            style={{ filter: 'drop-shadow(0 0.04px 0.08px rgba(0,0,0,0.6))' }}
          />
          <circle cx={arrowFrom.x} cy={arrowFrom.y} r="0.12" fill="rgba(52, 211, 153, 0.9)" />
        </svg>
      )}
    </div>
  );

  if (coordMode === 'outside') {
    return (
      <div className="w-full max-w-full grid grid-cols-[16px_1fr] gap-x-1 gap-y-1 items-stretch">
        <div className="grid grid-rows-8 py-1 select-none" aria-hidden="true">
          {rankLabelsOrdered.map((r) => (
            <span
              key={r}
              className="flex items-center justify-center text-[10px] font-mono font-semibold"
              style={{ color: outsideCoordColor }}
            >
              {r}
            </span>
          ))}
        </div>
        {boardInner}
        <div />
        <div className="grid grid-cols-8 px-1 select-none" aria-hidden="true">
          {fileLabelsOrdered.map((f) => (
            <span
              key={f}
              className="flex items-center justify-center text-[10px] font-mono font-semibold leading-none"
              style={{ color: outsideCoordColor }}
            >
              {f}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return boardInner;
}

function squareOpacityLooksFrosted(opacity: number): boolean {
  return opacity < 0.88;
}

interface CapturedStripProps {
  capturedPieces: PieceSymbol[];
  capturedColor: PieceColor;
  advantage: number;
  piecePreset?: PiecePresetId;
  customPieces?: Partial<Record<PieceCode, string>>;
}

export function CapturedStrip({
  capturedPieces,
  capturedColor,
  advantage,
  piecePreset,
  customPieces
}: CapturedStripProps) {
  return (
    <div className="flex items-center gap-1 min-h-[22px]">
      <div className="flex items-center -space-x-1.5">
        {capturedPieces.slice(0, 12).map((p, idx) => (
          <span key={`${p}-${idx}`} className="w-4 h-4 sm:w-[18px] sm:h-[18px] inline-flex">
            <ChessPieceSvg
              color={capturedColor}
              type={p}
              piecePreset={piecePreset}
              customPieces={customPieces}
            />
          </span>
        ))}
      </div>
      {advantage > 0 && (
        <span className="font-mono text-[11px] font-semibold tabular-nums text-[#D8B36A] ml-1.5">
          +{advantage}
        </span>
      )}
    </div>
  );
}
