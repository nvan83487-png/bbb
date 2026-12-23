import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import {
  evaluateBoard,
  chooseBestMove,
  classifyPlayerMove,
  getAiDifficultyProfile,
  getAnalysisBestMove,
  gradeMoveQuality,
  getMaterialDiff,
  formatEvalDisplay,
  computeAccuracyPercent,
  computeGradeCounts
} from './chessAi';
import { mapEloToStockfishConfig } from './stockfishWorker';

test('evaluateBoard returns 0 at starting position', () => {
  const chess = new Chess();
  assert.equal(evaluateBoard(chess), 0);
});

test('evaluateBoard detects checkmate correctly', () => {
  const chess = new Chess();
  chess.move('f3');
  chess.move('e5');
  chess.move('g4');
  chess.move('Qh4#');
  assert.equal(chess.isCheckmate(), true);
  assert.ok(evaluateBoard(chess) < -90000);
  assert.equal(formatEvalDisplay(evaluateBoard(chess)), '-M');
});

test('chooseBestMove finds mate in 1 for strong ELO', () => {
  const chess = new Chess('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4');
  const move = chooseBestMove(chess, 2100, '', true);
  assert.ok(move !== null);
  assert.equal(move.san, 'Qxf7#');
});

test('chooseBestMove uses Opening Book for high ELO at opening position', () => {
  const chess = new Chess();
  const move = chooseBestMove(chess, 1850);
  assert.ok(move !== null);
  assert.ok(['e4', 'd4', 'c4', 'Nf3', 'e3', 'd3', 'g3', 'b3'].includes(move.san));
});

test('getAiDifficultyProfile scales depth, quiescence, and blunder chance up to ELO 3000', () => {
  const low = getAiDifficultyProfile(500);
  const mid = getAiDifficultyProfile(1400);
  const high = getAiDifficultyProfile(2100);
  const god = getAiDifficultyProfile(3000);

  assert.ok(low.qDepth < mid.qDepth);
  assert.ok(mid.depth <= high.depth);
  assert.ok(high.depth <= god.depth);
  assert.ok(low.blunderChance > mid.blunderChance);
  assert.ok(mid.blunderChance > high.blunderChance);
  assert.equal(god.blunderChance, 0);
});

test('mapEloToStockfishConfig maps 400..3000 monotonically to skillLevel and depth', () => {
  const cLow = mapEloToStockfishConfig(400);
  const cMid = mapEloToStockfishConfig(1600);
  const cTop = mapEloToStockfishConfig(2900);

  assert.ok(cLow.skillLevel < cMid.skillLevel);
  assert.ok(cMid.skillLevel < cTop.skillLevel);
  assert.ok(cLow.depth < cTop.depth);
  assert.equal(cTop.skillLevel, 20);
  assert.ok(cLow.secondaryPickChance > cTop.secondaryPickChance);
});

test('getAnalysisBestMove finds winning capture and mate hint', () => {
  const matePos = new Chess('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4');
  const analysis = getAnalysisBestMove(matePos);
  assert.equal(analysis.bestMove?.san, 'Qxf7#');
});

test('gradeMoveQuality classifies 9-tier Chess.com grades and guards brilliant strictly', () => {
  const best = { from: 'e2', to: 'e4', san: 'e4' };
  assert.equal(gradeMoveQuality('e4', 'w', 0, 20, best).grade, 'best');
  assert.equal(gradeMoveQuality('d4', 'w', 0, -10, best).grade, 'excellent');
  assert.equal(gradeMoveQuality('c4', 'w', 0, -35, best).grade, 'good');
  assert.equal(gradeMoveQuality('a3', 'w', 0, -70, best).grade, 'inaccuracy');
  assert.equal(gradeMoveQuality('h3', 'w', 0, -150, best).grade, 'mistake');
  assert.equal(gradeMoveQuality('f3', 'w', 0, -320, best).grade, 'blunder');

  // Book move
  assert.equal(
    gradeMoveQuality('e4', 'w', 0, -10, best, { isBookMove: true, searchDepth: 3 }).grade,
    'book'
  );

  // Strict brilliant guard: requires sacrifice AND depth >= 2 AND non-losing eval
  assert.equal(
    gradeMoveQuality('Nxf7', 'w', 0, 220, { from: 'g5', to: 'f7', san: 'Nxf7' }, {
      isSacrifice: true,
      searchDepth: 3
    }).grade,
    'brilliant'
  );
  // Without sacrifice -> great (not fake brilliant)
  assert.equal(
    gradeMoveQuality('Qxf7#', 'w', 0, 220, { from: 'f3', to: 'f7', san: 'Qxf7#' }, {
      isSacrifice: false,
      searchDepth: 3,
      secondBestScoreCp: 20
    }).grade,
    'great'
  );
  // Shallow depth (<2) even with sacrifice -> must NOT return brilliant
  assert.notEqual(
    gradeMoveQuality('Nxf7', 'w', 0, 120, { from: 'g5', to: 'f7', san: 'Nxf7' }, {
      isSacrifice: true,
      searchDepth: 1
    }).grade,
    'brilliant'
  );
});

test('computeAccuracyPercent and computeGradeCounts summarize move review entries', () => {
  const entries = [
    { ply: 0, moveNumber: 1, mover: 'w' as const, san: 'e4', from: 'e2', to: 'e4', fenBefore: '', fenAfter: '', grade: 'best' as const, labelVi: 'Tốt nhất', deltaCp: 0, evalBeforeWhiteCp: 0, evalAfterWhiteCp: 20 },
    { ply: 1, moveNumber: 1, mover: 'b' as const, san: 'e5', from: 'e7', to: 'e5', fenBefore: '', fenAfter: '', grade: 'excellent' as const, labelVi: 'Xuất sắc', deltaCp: -10, evalBeforeWhiteCp: 20, evalAfterWhiteCp: 30 },
    { ply: 2, moveNumber: 2, mover: 'w' as const, san: 'Qh5', from: 'd1', to: 'h5', fenBefore: '', fenAfter: '', grade: 'blunder' as const, labelVi: 'Sai lầm nghiêm trọng', deltaCp: -270, evalBeforeWhiteCp: 30, evalAfterWhiteCp: -240 }
  ];
  const whiteAcc = computeAccuracyPercent(entries, 'w');
  const blackAcc = computeAccuracyPercent(entries, 'b');
  assert.ok(whiteAcc < blackAcc);
  assert.ok(blackAcc > 85);

  const counts = computeGradeCounts(entries);
  assert.equal(counts.best, 1);
  assert.equal(counts.excellent, 1);
  assert.equal(counts.blunder, 1);
  assert.equal(counts.brilliant, 0);
});

test('classifyPlayerMove detects blunder, good move, check, and capture', () => {
  assert.equal(classifyPlayerMove(0, -350, 'w', false, false), 'PLAYER_BLUNDER');
  assert.equal(classifyPlayerMove(0, 220, 'w', false, false), 'PLAYER_GOOD_MOVE');
  assert.equal(classifyPlayerMove(0, 40, 'w', false, true), 'CHECK');
  assert.equal(classifyPlayerMove(0, 40, 'w', true, false), 'CAPTURE');
  assert.equal(classifyPlayerMove(0, 10, 'w', false, false), null);
});

test('chess.js rules support en passant, promotion, and material diff', () => {
  const ep = new Chess('rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2');
  const epMove = ep.move({ from: 'e5', to: 'd6' });
  assert.ok(epMove?.flags.includes('e'));

  const promo = new Chess('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  const promoMove = promo.move({ from: 'a7', to: 'a8', promotion: 'q' });
  assert.equal(promoMove?.promotion, 'q');

  const diff = getMaterialDiff(promo);
  assert.equal(diff.whiteAdvantage, 9);
});
