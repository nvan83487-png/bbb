import type { Chess, Move } from 'chess.js';
import type {
  AIModifiers,
  BestMoveHint,
  DialogueCategory,
  EngineSource,
  MoveAnalysis,
  MoveGrade,
  MoveReviewEntry,
  PieceColor,
  PieceSymbol
} from '../types/chess';
import { mapEloToStockfishConfig, stockfishManager } from './stockfishWorker';

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 335,
  r: 500,
  q: 900,
  k: 20000
};

// Piece-Square Tables from White's perspective (rank 8 at index 0 -> rank 1 at index 7)
const PST_PAWN_MID = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 55, 55, 50, 50, 50],
  [12, 12, 22, 32, 32, 22, 12, 12],
  [6, 6, 14, 28, 28, 14, 6, 6],
  [0, 0, 8, 24, 24, 8, 0, 0],
  [6, -4, -10, 0, 0, -10, -4, 6],
  [6, 10, 10, -22, -22, 10, 10, 6],
  [0, 0, 0, 0, 0, 0, 0, 0]
];

const PST_PAWN_END = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [85, 85, 85, 85, 85, 85, 85, 85],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [28, 28, 28, 28, 28, 28, 28, 28],
  [14, 14, 14, 14, 14, 14, 14, 14],
  [4, 4, 4, 4, 4, 4, 4, 4],
  [0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0]
];

const PST_KNIGHT = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 2, 2, 0, -20, -40],
  [-30, 2, 12, 18, 18, 12, 2, -30],
  [-30, 5, 16, 22, 22, 16, 5, -30],
  [-30, 2, 16, 22, 22, 16, 2, -30],
  [-30, 5, 12, 16, 16, 12, 5, -30],
  [-40, -20, 0, 6, 6, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50]
];

const PST_BISHOP = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 2, 0, 0, 0, 0, 2, -10],
  [-10, 2, 8, 12, 12, 8, 2, -10],
  [-10, 8, 8, 12, 12, 8, 8, -10],
  [-10, 2, 12, 12, 12, 12, 2, -10],
  [-10, 12, 12, 12, 12, 12, 12, -10],
  [-10, 8, 0, 0, 0, 0, 8, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20]
];

const PST_ROOK = [
  [0, 0, 2, 4, 4, 2, 0, 0],
  [8, 12, 12, 12, 12, 12, 12, 8],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 2, 8, 8, 2, 0, 0]
];

const PST_QUEEN = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20]
];

const PST_KING_MID = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [22, 22, 2, 0, 0, 2, 22, 22],
  [24, 34, 12, 0, 0, 12, 34, 24]
];

const PST_KING_END = [
  [-50, -40, -30, -20, -20, -30, -40, -50],
  [-30, -20, -10, 0, 0, -10, -20, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -10, 30, 42, 42, 30, -10, -30],
  [-30, -10, 30, 42, 42, 30, -10, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -28, 0, 0, 0, 0, -28, -30],
  [-50, -30, -30, -30, -30, -30, -30, -50]
];

const MATE_SCORE = 99000;

/**
 * Compact curated Opening Book keyed by SAN move history joined by spaces.
 * Values are candidate next SAN moves played by club-to-master players.
 */
const OPENING_BOOK: Record<string, string[]> = {
  '': ['e4', 'd4', 'c4', 'Nf3'],
  e4: ['e5', 'c5', 'e6', 'c6'],
  'e4 e5': ['Nf3', 'Bc4', 'Nc3'],
  'e4 e5 Nf3': ['Nc6', 'Nf6'],
  'e4 e5 Nf3 Nc6': ['Bb5', 'Bc4', 'd4'],
  'e4 e5 Nf3 Nc6 Bc4': ['Bc5', 'Nf6'],
  'e4 e5 Nf3 Nc6 Bb5': ['a6', 'Nf6', 'Bc5'],
  'e4 e5 Nf3 Nc6 Bb5 a6': ['Ba4'],
  'e4 e5 Nf3 Nc6 Bb5 a6 Ba4': ['Nf6', 'Bc5'],
  'e4 c5': ['Nf3', 'Nc3', 'c3'],
  'e4 c5 Nf3': ['d6', 'Nc6', 'e6'],
  'e4 c5 Nf3 d6': ['d4'],
  'e4 c5 Nf3 Nc6': ['d4', 'Bb5'],
  'e4 e6': ['d4'],
  'e4 e6 d4': ['d5'],
  'e4 e6 d4 d5': ['Nc3', 'Nd2', 'e5'],
  'e4 c6': ['d4'],
  'e4 c6 d4': ['d5'],
  'e4 c6 d4 d5': ['Nc3', 'e5', 'exd5'],
  d4: ['d5', 'Nf6', 'e6'],
  'd4 d5': ['c4', 'Nf3', 'Bf4'],
  'd4 d5 c4': ['e6', 'c6', 'dxc4'],
  'd4 d5 c4 e6': ['Nc3', 'Nf3'],
  'd4 d5 c4 c6': ['Nf3', 'Nc3'],
  'd4 Nf6': ['c4', 'Nf3', 'Bf4'],
  'd4 Nf6 c4': ['e6', 'g6', 'c5'],
  'd4 Nf6 c4 g6': ['Nc3'],
  'd4 Nf6 c4 g6 Nc3': ['Bg7', 'd5'],
  'd4 Nf6 c4 e6': ['Nc3', 'Nf3'],
  'd4 Nf6 c4 e6 Nc3': ['Bb4', 'd5'],
  c4: ['e5', 'Nf6', 'c5'],
  Nf3: ['d5', 'Nf6', 'c5']
};

function getOpeningBookMove(chess: Chess, elo: number): Move | null {
  if (elo < 950) return null;
  const hist = chess.history();
  if (hist.length > 8) return null;

  const key = hist.join(' ');
  const candidates = OPENING_BOOK[key];
  if (!candidates || candidates.length === 0) return null;

  // Higher ELO stays faithful to mainlines longer
  const skipChance = elo < 1200 ? 0.45 : elo < 1550 ? 0.18 : 0.05;
  if (Math.random() < skipChance) return null;

  const legalMoves = chess.moves({ verbose: true });
  const matches = legalMoves.filter((m) => candidates.includes(m.san));
  if (matches.length === 0) return null;

  return matches[Math.floor(Math.random() * matches.length)];
}

export function isOpeningBookPosition(historySanBefore: string[], san: string): boolean {
  if (historySanBefore.length > 8) return false;
  const key = historySanBefore.join(' ');
  const candidates = OPENING_BOOK[key];
  return Boolean(candidates && candidates.includes(san));
}

function uciToLegalMove(chess: Chess, uci: string | null): Move | null {
  if (!uci || uci.length < 4) return null;
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promotion = uci.length >= 5 ? uci[4] : undefined;
  const legalMoves = chess.moves({ verbose: true });
  return (
    legalMoves.find(
      (m) =>
        m.from === from &&
        m.to === to &&
        (!promotion || m.promotion === promotion)
    ) ?? null
  );
}

/**
 * Checks whether a move genuinely sacrifices material onto a defended square
 * (e.g. drops a higher-value piece or leaves the moved piece hanging to a lower-value piece).
 * Used as a strict prerequisite for Chess.com-style Brilliant (!!) labeling.
 */
export function detectTacticalSacrifice(chessBefore: Chess, move: Move): boolean {
  try {
    const movedVal = PIECE_VALUES[move.piece];
    // Pawns rarely count as brilliant sacrifices unless very tactical; skip simple pawn pushes
    if (movedVal < PIECE_VALUES.n) return false;
    const capturedVal = move.captured ? PIECE_VALUES[move.captured] : 0;

    // Clone FEN safely via the same Chess constructor without importing runtime class explicitly
    const ChessCtor = chessBefore.constructor as new (fen?: string) => Chess;
    const sim = new ChessCtor(chessBefore.fen());
    const played = sim.move({
      from: move.from,
      to: move.to,
      promotion: move.promotion
    });
    if (!played) return false;

    const oppMoves = sim.moves({ verbose: true });
    const capturesOnDest = oppMoves.filter((m) => m.to === move.to);
    if (capturesOnDest.length === 0) return false;

    // Lowest attacker value by opponent
    const minAttackerVal = Math.min(...capturesOnDest.map((m) => PIECE_VALUES[m.piece]));
    const netDirectLoss = movedVal - capturedVal;

    // True sacrifice if opponent can capture the moved piece for net gain >= 150cp
    // OR capture with a strictly cheaper piece (e.g. Queen/Rook/Minor into pawn/minor attack)
    return netDirectLoss >= 150 || minAttackerVal < movedVal - 60;
  } catch {
    return false;
  }
}

function getPstBonus(
  type: PieceSymbol,
  color: PieceColor,
  row: number,
  col: number,
  phase: number // 0 = pure endgame, 1 = full opening/midgame
): number {
  const r = color === 'w' ? row : 7 - row;
  switch (type) {
    case 'p': {
      const mid = PST_PAWN_MID[r][col];
      const end = PST_PAWN_END[r][col];
      return mid * phase + end * (1 - phase);
    }
    case 'n':
      return PST_KNIGHT[r][col];
    case 'b':
      return PST_BISHOP[r][col];
    case 'r':
      return PST_ROOK[r][col];
    case 'q':
      return PST_QUEEN[r][col];
    case 'k': {
      const mid = PST_KING_MID[r][col];
      const end = PST_KING_END[r][col];
      return mid * phase + end * (1 - phase);
    }
  }
}

/**
 * Tapered positional evaluation in centipawns from White's perspective.
 * Accounts for material, midgame/endgame PST interpolation, bishop pair, and pawn files.
 */
function staticEvaluate(chess: Chess): number {
  const board = chess.board();
  let phaseScore = 0;
  let whiteBishops = 0;
  let blackBishops = 0;
  const whitePawnsOnFile = [0, 0, 0, 0, 0, 0, 0, 0];
  const blackPawnsOnFile = [0, 0, 0, 0, 0, 0, 0, 0];
  const whiteRooks: Array<[number, number]> = [];
  const blackRooks: Array<[number, number]> = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      if (p.type === 'n' || p.type === 'b') phaseScore += 1;
      else if (p.type === 'r') phaseScore += 2;
      else if (p.type === 'q') phaseScore += 4;

      if (p.type === 'b') {
        if (p.color === 'w') whiteBishops++;
        else blackBishops++;
      } else if (p.type === 'p') {
        if (p.color === 'w') whitePawnsOnFile[c]++;
        else blackPawnsOnFile[c]++;
      } else if (p.type === 'r') {
        if (p.color === 'w') whiteRooks.push([r, c]);
        else blackRooks.push([r, c]);
      }
    }
  }

  const phase = Math.min(1, phaseScore / 24);
  let score = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const val = PIECE_VALUES[piece.type] + getPstBonus(piece.type, piece.color, r, c, phase);
      score += piece.color === 'w' ? val : -val;
    }
  }

  // Bishop pair bonus
  if (whiteBishops >= 2) score += 32;
  if (blackBishops >= 2) score -= 32;

  // Doubled pawns penalty
  for (let c = 0; c < 8; c++) {
    if (whitePawnsOnFile[c] > 1) score -= 12 * (whitePawnsOnFile[c] - 1);
    if (blackPawnsOnFile[c] > 1) score += 12 * (blackPawnsOnFile[c] - 1);
  }

  // Rook on open / semi-open file bonus
  for (const [, c] of whiteRooks) {
    if (whitePawnsOnFile[c] === 0) {
      score += blackPawnsOnFile[c] === 0 ? 22 : 11;
    }
  }
  for (const [, c] of blackRooks) {
    if (blackPawnsOnFile[c] === 0) {
      score -= whitePawnsOnFile[c] === 0 ? 22 : 11;
    }
  }

  return Math.round(score);
}

/**
 * Full board evaluation handling checkmate and draw states.
 */
export function evaluateBoard(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -MATE_SCORE : MATE_SCORE;
  }
  if (chess.isStalemate() || chess.isInsufficientMaterial()) {
    return 0;
  }
  return staticEvaluate(chess);
}

export interface AiDifficultyProfile {
  depth: number;
  qDepth: number;
  blunderChance: number;
  noiseCp: number;
  thinkMs: number;
  label: string;
}

export function getAiDifficultyProfile(elo: number): AiDifficultyProfile {
  const e = Math.max(400, Math.min(3000, Math.round(elo)));
  if (e < 700) {
    return { depth: 1, qDepth: 0, blunderChance: 0.44, noiseCp: 220, thinkMs: 420, label: 'Tập sự' };
  }
  if (e < 1050) {
    return { depth: 1, qDepth: 1, blunderChance: 0.24, noiseCp: 130, thinkMs: 480, label: 'Phong trào' };
  }
  if (e < 1350) {
    return { depth: 2, qDepth: 1, blunderChance: 0.12, noiseCp: 70, thinkMs: 560, label: 'Trung cấp' };
  }
  if (e < 1650) {
    return { depth: 2, qDepth: 2, blunderChance: 0.04, noiseCp: 26, thinkMs: 620, label: 'Khá mạnh' };
  }
  if (e < 1950) {
    return { depth: 3, qDepth: 2, blunderChance: 0.015, noiseCp: 14, thinkMs: 680, label: 'Kiện tướng' };
  }
  if (e < 2200) {
    return { depth: 3, qDepth: 2, blunderChance: 0.005, noiseCp: 8, thinkMs: 740, label: 'Kiện tướng QT' };
  }
  if (e < 2600) {
    return { depth: 3, qDepth: 3, blunderChance: 0, noiseCp: 4, thinkMs: 820, label: 'Đại kiện tướng' };
  }
  if (e < 2800) {
    return { depth: 3, qDepth: 4, blunderChance: 0, noiseCp: 2, thinkMs: 920, label: 'Siêu ĐKT' };
  }
  return { depth: 4, qDepth: 2, blunderChance: 0, noiseCp: 0, thinkMs: 1050, label: 'Thần cơ 3000' };
}

const CENTER_SQUARES = new Set(['d4', 'e4', 'd5', 'e5']);

function scoreMoveOrder(m: Move): number {
  let s = 0;
  if (m.captured) {
    // MVV-LVA: prefer winning high-value piece with low-value piece
    s += 12 * PIECE_VALUES[m.captured] - PIECE_VALUES[m.piece] + 500;
  }
  if (m.promotion) {
    s += PIECE_VALUES[m.promotion] + 400;
  }
  if (m.san.includes('#')) s += 90000;
  else if (m.san.includes('+')) s += 160;
  if (CENTER_SQUARES.has(m.to)) s += 24;
  return s;
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));
}

/**
 * Quiescence search extends tactical capture/promotion lines to avoid the horizon effect.
 */
function quiescence(
  chess: Chess,
  alpha: number,
  beta: number,
  maximizingWhite: boolean,
  qDepthLeft: number
): number {
  const standPat = staticEvaluate(chess);

  if (maximizingWhite) {
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;
  } else {
    if (standPat <= alpha) return alpha;
    if (standPat < beta) beta = standPat;
  }

  if (qDepthLeft <= 0) return standPat;

  const tacticalMoves = chess
    .moves({ verbose: true })
    .filter((m) => Boolean(m.captured || m.promotion));
  if (tacticalMoves.length === 0) return standPat;

  const ordered = orderMoves(tacticalMoves);
  const limit = Math.min(ordered.length, 8);

  if (maximizingWhite) {
    for (let i = 0; i < limit; i++) {
      chess.move(ordered[i]);
      const val = quiescence(chess, alpha, beta, false, qDepthLeft - 1);
      chess.undo();
      if (val >= beta) return beta;
      if (val > alpha) alpha = val;
    }
    return alpha;
  } else {
    for (let i = 0; i < limit; i++) {
      chess.move(ordered[i]);
      const val = quiescence(chess, alpha, beta, true, qDepthLeft - 1);
      chess.undo();
      if (val <= alpha) return alpha;
      if (val < beta) beta = val;
    }
    return beta;
  }
}

function minimax(
  chess: Chess,
  depth: number,
  qDepth: number,
  alpha: number,
  beta: number,
  maximizingWhite: boolean
): number {
  if (depth === 0) {
    return qDepth > 0
      ? quiescence(chess, alpha, beta, maximizingWhite, qDepth)
      : staticEvaluate(chess);
  }

  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) {
    if (chess.inCheck()) {
      return maximizingWhite ? -(MATE_SCORE + depth) : MATE_SCORE + depth;
    }
    return 0;
  }

  const ordered = orderMoves(moves);
  const limit = depth >= 2 && ordered.length > 20 ? 20 : ordered.length;

  if (maximizingWhite) {
    let maxEval = -Infinity;
    for (let i = 0; i < limit; i++) {
      chess.move(ordered[i]);
      const val = minimax(chess, depth - 1, qDepth, alpha, beta, false);
      chess.undo();
      if (val > maxEval) maxEval = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (let i = 0; i < limit; i++) {
      chess.move(ordered[i]);
      const val = minimax(chess, depth - 1, qDepth, alpha, beta, true);
      chess.undo();
      if (val < minEval) minEval = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function chooseBestMove(
  chess: Chess,
  elo: number,
  personality = '',
  skipBook = false,
  modifiers?: AIModifiers
): Move | null {
  let rawMoves: Move[] = [];
  try {
    rawMoves = chess.moves({ verbose: true });
    if (rawMoves.length === 0) return null;
    if (rawMoves.length === 1) return rawMoves[0];

    const effectiveElo = Math.max(
      400,
      Math.min(3000, Math.round(elo + (modifiers?.eloDelta ?? 0)))
    );

    const moves = orderMoves(rawMoves);

    // Instant mate-in-1 detection for effective ELO >= 850
    if (effectiveElo >= 850) {
      const mateInOne = moves.find((m) => m.san.includes('#'));
      if (mateInOne) return mateInOne;
    }

    // Opening Book lookup for realistic openings
    if (!skipBook) {
      const bookMove = getOpeningBookMove(chess, effectiveElo);
      if (bookMove) return bookMove;
    }

    const profile = getAiDifficultyProfile(effectiveElo);
    const maximizingWhite = chess.turn() === 'w';

    const adjustedBlunderChance = Math.max(
      0,
      Math.min(
        0.65,
        profile.blunderChance * (modifiers?.blunderMult ?? 1) +
          (modifiers?.blunderBonus ?? 0)
      )
    );

    // Intentional tactical miss / blunder scaled by effective ELO + mood/event
    if (adjustedBlunderChance > 0 && Math.random() < adjustedBlunderChance) {
      const randomIdx = Math.floor(Math.random() * moves.length);
      return moves[randomIdx];
    }

    const baseAggressiveBias = /tấn công|nhiệt huyết|sắc sảo|lạnh lùng|cà khịa/i.test(
      personality
    )
      ? 12
      : 0;
    const aggressiveBias = baseAggressiveBias + (modifiers?.attackBias ?? 0);

    let alpha = -Infinity;
    let beta = Infinity;
    const scored: Array<{ move: Move; score: number }> = [];

    for (const move of moves) {
      chess.move(move);
      let score = minimax(
        chess,
        Math.max(0, profile.depth - 1),
        profile.qDepth,
        alpha,
        beta,
        !maximizingWhite
      );
      chess.undo();

      if (aggressiveBias !== 0 && (move.captured || move.san.includes('+'))) {
        score += maximizingWhite ? aggressiveBias : -aggressiveBias;
      }

      if (profile.noiseCp > 0) {
        const jitter = (Math.random() * 2 - 1) * profile.noiseCp;
        score += jitter;
      }

      scored.push({ move, score });

      if (profile.noiseCp <= 18) {
        if (maximizingWhite && score > alpha) alpha = score;
        if (!maximizingWhite && score < beta) beta = score;
      }
    }

    scored.sort((a, b) => (maximizingWhite ? b.score - a.score : a.score - b.score));
    return scored[0]?.move ?? moves[0];
  } catch {
    // Guaranteed legal fallback so the game can never stall on an AI exception
    if (rawMoves.length > 0) return rawMoves[0];
    try {
      const fallback = chess.moves({ verbose: true });
      return fallback[0] ?? null;
    } catch {
      return null;
    }
  }
}

export interface EngineMoveChoice {
  move: Move | null;
  source: EngineSource;
  depthReached: number;
  aborted: boolean;
  timedOut: boolean;
}

/**
 * Primary async move selector: uses Stockfish.js Web Worker when available
 * with full Elo 400–3000 Skill Level / Depth / MultiPV / secondary-pick mapping,
 * and falls back seamlessly to local Minimax + Alpha-Beta + Quiescence.
 */
export async function chooseBestMoveWithEngine(
  chess: Chess,
  elo: number,
  personality = '',
  skipBook = false,
  modifiers?: AIModifiers,
  timeoutMs = 5500
): Promise<EngineMoveChoice> {
  const effectiveElo = Math.max(
    400,
    Math.min(3000, Math.round(elo + (modifiers?.eloDelta ?? 0)))
  );
  const rawMoves = chess.moves({ verbose: true });
  if (rawMoves.length === 0) {
    return { move: null, source: stockfishManager.getStatus().source, depthReached: 0, aborted: false, timedOut: false };
  }
  if (rawMoves.length === 1) {
    return { move: rawMoves[0], source: stockfishManager.getStatus().source, depthReached: 1, aborted: false, timedOut: false };
  }

  // Instant mate-in-1 detection for effective ELO >= 850
  if (effectiveElo >= 850) {
    const mateInOne = rawMoves.find((m) => m.san.includes('#'));
    if (mateInOne) {
      return { move: mateInOne, source: stockfishManager.getStatus().source, depthReached: 1, aborted: false, timedOut: false };
    }
  }

  // Curated Opening Book for crisp opening theory
  if (!skipBook) {
    const bookMove = getOpeningBookMove(chess, effectiveElo);
    if (bookMove) {
      return { move: bookMove, source: stockfishManager.getStatus().source, depthReached: 1, aborted: false, timedOut: false };
    }
  }

  const sfConfig = mapEloToStockfishConfig(effectiveElo);
  const adjustedSecondaryChance = Math.max(
    0,
    Math.min(0.75, sfConfig.secondaryPickChance * (modifiers?.blunderMult ?? 1) + (modifiers?.blunderBonus ?? 0))
  );

  const sfResult = await stockfishManager.search({
    fen: chess.fen(),
    elo: effectiveElo,
    depth: sfConfig.depth,
    skillLevel: sfConfig.skillLevel,
    multiPv: sfConfig.multiPv,
    movetimeMs: sfConfig.movetimeMs,
    timeoutMs
  });

  if (sfResult.aborted) {
    return { move: null, source: sfResult.source, depthReached: sfResult.depthReached, aborted: true, timedOut: false };
  }

  if (sfResult.source === 'stockfish' && (sfResult.bestUci || sfResult.candidates.length > 0)) {
    let chosenUci = sfResult.bestUci;
    if (
      sfResult.candidates.length > 1 &&
      adjustedSecondaryChance > 0 &&
      Math.random() < adjustedSecondaryChance
    ) {
      const altIndex = Math.min(
        sfResult.candidates.length - 1,
        1 + Math.floor(Math.random() * (sfResult.candidates.length - 1))
      );
      chosenUci = sfResult.candidates[altIndex]?.uciMove ?? sfResult.bestUci;
    }

    const legal = uciToLegalMove(chess, chosenUci) ?? uciToLegalMove(chess, sfResult.bestUci);
    if (legal) {
      return {
        move: legal,
        source: 'stockfish',
        depthReached: sfResult.depthReached || sfConfig.depth,
        aborted: false,
        timedOut: sfResult.timedOut
      };
    }
  }

  // Fallback to local Minimax + Alpha-Beta + Quiescence + PST
  const profile = getAiDifficultyProfile(effectiveElo);
  const fallbackMove = chooseBestMove(chess, elo, personality, skipBook, modifiers);
  return {
    move: fallbackMove,
    source: 'fallback',
    depthReached: profile.depth,
    aborted: false,
    timedOut: sfResult.timedOut
  };
}

/**
 * Computes a clean, deterministic best-move suggestion for Analysis mode & board arrows.
 * Uses a dedicated `analysisDepth` (1..3) completely independent of Bot ELO.
 */
export function getAnalysisBestMove(
  chess: Chess,
  analysisDepth = 2
): {
  bestMove: BestMoveHint | null;
  evalWhiteCp: number;
  secondBestScoreCp: number | null;
  depthReached: number;
  source: EngineSource;
} {
  if (chess.isGameOver()) {
    return {
      bestMove: null,
      evalWhiteCp: evaluateBoard(chess),
      secondBestScoreCp: null,
      depthReached: 0,
      source: 'fallback'
    };
  }

  const rawMoves = chess.moves({ verbose: true });
  if (rawMoves.length === 0) {
    return {
      bestMove: null,
      evalWhiteCp: evaluateBoard(chess),
      secondBestScoreCp: null,
      depthReached: 0,
      source: 'fallback'
    };
  }

  const moves = orderMoves(rawMoves);
  const mateInOne = moves.find((m) => m.san.includes('#'));
  if (mateInOne) {
    return {
      bestMove: { from: mateInOne.from, to: mateInOne.to, san: mateInOne.san },
      evalWhiteCp: chess.turn() === 'w' ? MATE_SCORE : -MATE_SCORE,
      secondBestScoreCp: null,
      depthReached: Math.max(1, Math.min(3, Math.round(analysisDepth))),
      source: 'fallback'
    };
  }

  const clampedDepth = Math.max(1, Math.min(3, Math.round(analysisDepth)));
  const childDepth = Math.max(0, clampedDepth - 1);
  const qDepth = clampedDepth === 1 ? 1 : clampedDepth === 2 ? 2 : 2;
  const maxCandidates = clampedDepth === 3 ? Math.min(moves.length, 22) : Math.min(moves.length, 28);

  const maximizingWhite = chess.turn() === 'w';
  const results: Array<{ move: Move; score: number }> = [];

  for (let i = 0; i < maxCandidates; i++) {
    const move = moves[i];
    chess.move(move);
    const val = minimax(chess, childDepth, qDepth, -Infinity, Infinity, !maximizingWhite);
    chess.undo();
    results.push({ move, score: val });
  }

  results.sort((a, b) => (maximizingWhite ? b.score - a.score : a.score - b.score));
  const best = results[0]?.move ?? moves[0];
  const bestScore = results[0]?.score ?? staticEvaluate(chess);
  const secondBestScoreCp = results[1] ? results[1].score : null;

  return {
    bestMove: { from: best.from, to: best.to, san: best.san },
    evalWhiteCp: bestScore,
    secondBestScoreCp,
    depthReached: clampedDepth,
    source: 'fallback'
  };
}

export interface MoveGradeMeta {
  grade: MoveGrade;
  labelVi: string;
  symbol: string;
  colorHex: string;
  badgeClass: string;
  textClass: string;
}

export const MOVE_GRADE_ORDER: MoveGrade[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'blunder'
];

export const MOVE_GRADE_META: Record<MoveGrade, MoveGradeMeta> = {
  brilliant: {
    grade: 'brilliant',
    labelVi: 'Thiên tài',
    symbol: '!!',
    colorHex: '#22d3ee',
    badgeClass: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200',
    textClass: 'text-cyan-300'
  },
  great: {
    grade: 'great',
    labelVi: 'Tuyệt vời',
    symbol: '!',
    colorHex: '#60a5fa',
    badgeClass: 'bg-sky-500/20 border-sky-400/50 text-sky-200',
    textClass: 'text-sky-300'
  },
  best: {
    grade: 'best',
    labelVi: 'Tốt nhất',
    symbol: '★',
    colorHex: '#34d399',
    badgeClass: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
    textClass: 'text-emerald-300'
  },
  excellent: {
    grade: 'excellent',
    labelVi: 'Xuất sắc',
    symbol: '✓',
    colorHex: '#4ade80',
    badgeClass: 'bg-green-500/18 border-green-400/45 text-green-200',
    textClass: 'text-green-300'
  },
  good: {
    grade: 'good',
    labelVi: 'Tốt',
    symbol: '○',
    colorHex: '#a3e635',
    badgeClass: 'bg-lime-500/16 border-lime-400/35 text-lime-200',
    textClass: 'text-lime-300'
  },
  book: {
    grade: 'book',
    labelVi: 'Sách khai cuộc',
    symbol: '📖',
    colorHex: '#d4a373',
    badgeClass: 'bg-amber-700/25 border-amber-500/40 text-amber-200',
    textClass: 'text-amber-300'
  },
  inaccuracy: {
    grade: 'inaccuracy',
    labelVi: 'Chưa chuẩn',
    symbol: '?!',
    colorHex: '#fbbf24',
    badgeClass: 'bg-amber-500/20 border-amber-400/45 text-amber-200',
    textClass: 'text-amber-300'
  },
  mistake: {
    grade: 'mistake',
    labelVi: 'Sai lầm',
    symbol: '?',
    colorHex: '#fb923c',
    badgeClass: 'bg-orange-500/20 border-orange-400/50 text-orange-200',
    textClass: 'text-orange-300'
  },
  blunder: {
    grade: 'blunder',
    labelVi: 'Blunder',
    symbol: '??',
    colorHex: '#f43f5e',
    badgeClass: 'bg-rose-500/22 border-rose-400/55 text-rose-200',
    textClass: 'text-rose-300'
  }
};

export interface GradeMoveOptions {
  isBookMove?: boolean;
  isSacrifice?: boolean;
  searchDepth?: number;
  secondBestScoreCp?: number | null;
}

/**
 * Classifies a move into 9 Chess.com-style tiers.
 * Enforces a strict guard on Brilliant (!!): requires a real tactical sacrifice,
 * favorable resulting eval (deltaCp >= -20), non-book move, and sufficient search depth (>= 2).
 */
export function gradeMoveQuality(
  san: string,
  mover: PieceColor,
  evalBeforeWhiteCp: number,
  evalAfterWhiteCp: number,
  bestMoveBefore?: BestMoveHint | null,
  options?: GradeMoveOptions
): MoveAnalysis {
  const perspective = mover === 'w' ? 1 : -1;
  const deltaCp = Math.round((evalAfterWhiteCp - evalBeforeWhiteCp) * perspective);
  const matchedBest = Boolean(bestMoveBefore && bestMoveBefore.san === san);
  const isBookMove = Boolean(options?.isBookMove);
  const isSacrifice = Boolean(options?.isSacrifice);
  const searchDepth = options?.searchDepth ?? 0;
  const secondBestGapCp =
    options?.secondBestScoreCp !== null && options?.secondBestScoreCp !== undefined
      ? Math.round((evalAfterWhiteCp - options.secondBestScoreCp) * perspective)
      : 0;

  let grade: MoveGrade;

  if (isBookMove && deltaCp >= -45) {
    grade = 'book';
  } else if (san.includes('#')) {
    grade = isSacrifice && searchDepth >= 2 ? 'brilliant' : 'great';
  } else if (
    isSacrifice &&
    !isBookMove &&
    searchDepth >= 2 &&
    deltaCp >= -20 &&
    evalAfterWhiteCp * perspective >= -40
  ) {
    grade = 'brilliant';
  } else if (deltaCp <= -240) {
    grade = 'blunder';
  } else if (deltaCp <= -120) {
    grade = 'mistake';
  } else if (deltaCp <= -50) {
    grade = 'inaccuracy';
  } else if (
    (matchedBest && secondBestGapCp >= 110 && searchDepth >= 2) ||
    deltaCp >= 140
  ) {
    grade = 'great';
  } else if (matchedBest) {
    grade = 'best';
  } else if (deltaCp >= -20) {
    grade = 'excellent';
  } else {
    grade = 'good';
  }

  return {
    san,
    mover,
    grade,
    labelVi: MOVE_GRADE_META[grade].labelVi,
    deltaCp,
    evalAfterWhiteCp,
    bestMoveBefore,
    isSacrifice,
    searchDepth
  };
}

/**
 * Estimates Chess.com-like accuracy percentage (0..100) from centipawn loss per move.
 */
export function computeAccuracyPercent(
  entries: MoveReviewEntry[],
  color: PieceColor
): number {
  const mine = entries.filter((e) => e.mover === color);
  if (mine.length === 0) return 100;
  let total = 0;
  for (const e of mine) {
    const loss = e.grade === 'book' ? 0 : Math.max(0, -e.deltaCp);
    const acc = 103.1668 * Math.exp(-0.04354 * (loss / 10)) - 3.1669;
    total += Math.max(0, Math.min(100, acc));
  }
  return Math.round((total / mine.length) * 10) / 10;
}

export function computeGradeCounts(
  entries: Array<{ grade?: MoveGrade }>
): Record<MoveGrade, number> {
  const counts: Record<MoveGrade, number> = {
    brilliant: 0,
    great: 0,
    best: 0,
    excellent: 0,
    good: 0,
    book: 0,
    inaccuracy: 0,
    mistake: 0,
    blunder: 0
  };
  for (const item of entries) {
    if (item.grade && item.grade in counts) {
      counts[item.grade] += 1;
    }
  }
  return counts;
}

/**
 * Classifies a player's move for Waifu contextual dialogue triggers.
 */
export function classifyPlayerMove(
  evalBeforeWhiteCp: number,
  evalAfterWhiteCp: number,
  playerColor: PieceColor,
  moveWasCapture: boolean,
  moveWasCheck: boolean
): DialogueCategory | null {
  const perspective = playerColor === 'w' ? 1 : -1;
  const delta = (evalAfterWhiteCp - evalBeforeWhiteCp) * perspective;

  if (moveWasCheck) return 'CHECK';
  if (delta <= -170) return 'PLAYER_BLUNDER';
  if (delta >= 120) return 'PLAYER_GOOD_MOVE';
  if (moveWasCapture) return 'CAPTURE';
  return null;
}

export function formatEvalDisplay(evalWhiteCp: number): string {
  if (Math.abs(evalWhiteCp) >= MATE_SCORE - 1000) {
    return evalWhiteCp > 0 ? '+M' : '-M';
  }
  const pawns = evalWhiteCp / 100;
  const rounded = Math.abs(pawns) < 0.05 ? 0 : pawns;
  const sign = rounded > 0 ? '+' : '';
  return `${sign}${rounded.toFixed(1)}`;
}

export function formatDeltaCp(deltaCp: number): string {
  const pawns = deltaCp / 100;
  const sign = pawns > 0 ? '+' : '';
  return `${sign}${pawns.toFixed(2)}`;
}

export function getEvalBarPercent(evalWhiteCp: number): number {
  if (Math.abs(evalWhiteCp) >= MATE_SCORE - 1000) {
    return evalWhiteCp > 0 ? 96 : 4;
  }
  const clamped = Math.max(-1200, Math.min(1200, evalWhiteCp));
  const pct = 50 + Math.tanh(clamped / 420) * 46;
  return Math.max(4, Math.min(96, pct));
}

export function getMaterialDiff(chess: Chess): {
  capturedByWhite: PieceSymbol[];
  capturedByBlack: PieceSymbol[];
  whiteAdvantage: number;
} {
  const startCounts: Record<PieceSymbol, number> = {
    p: 8,
    n: 2,
    b: 2,
    r: 2,
    q: 1,
    k: 1
  };
  const currentW: Record<PieceSymbol, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
  const currentB: Record<PieceSymbol, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };

  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      if (piece.color === 'w') currentW[piece.type]++;
      else currentB[piece.type]++;
    }
  }

  const order: PieceSymbol[] = ['q', 'r', 'b', 'n', 'p'];
  const capturedByWhite: PieceSymbol[] = [];
  const capturedByBlack: PieceSymbol[] = [];
  let materialW = 0;
  let materialB = 0;

  for (const t of order) {
    const missingB = Math.max(0, startCounts[t] - currentB[t]);
    const missingW = Math.max(0, startCounts[t] - currentW[t]);
    for (let i = 0; i < missingB; i++) capturedByWhite.push(t);
    for (let i = 0; i < missingW; i++) capturedByBlack.push(t);
    materialW += currentW[t] * (PIECE_VALUES[t] / 100);
    materialB += currentB[t] * (PIECE_VALUES[t] / 100);
  }

  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdvantage: Math.round(materialW - materialB)
  };
}
