import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ELO_BORDER_PRESETS,
  getBorderPresetForElo,
  suggestBorderPresetFromTxt
} from './borderPresets';
import {
  analyzePlayerChat,
  applyAffectionGain,
  buildSquareTextureImage,
  composeAiModifiers,
  computeAffectionDelta,
  computeAiThinkDelayMs,
  computeEffectiveElo,
  createCalmMood,
  detectChatIntent,
  evaluateBluffTruthfulness,
  evaluateFracturedOnChat,
  evaluateFracturedOnPlayerBlunder,
  finalizeBluffInfo,
  getAutoContrastColor,
  getDifficultyConfig,
  getMoodPreset,
  getRelationshipStatus,
  hexToRgba,
  PACE_MODE_CONFIG,
  pickRematchLine,
  resolveRematchSide,
  tickMoodAndEvent,
  tryCreateBluffPrompt,
  tryHealFracturedOnGameEnd,
  tryTriggerMidGameEvent
} from './waifuSystems';
import { parseWaifuTxt } from './waifuParser';
import {
  BOARD_SKIN_PRESETS,
  DEFAULT_WAIFUS,
  PAGE_BG_PRESETS,
  PIECE_SKIN_PRESETS,
  SAMPLE_WAIFU_TXT
} from '../data/defaultWaifus';
import { normalizeSkinConfig } from './storage';

const baseWaifu = DEFAULT_WAIFUS[0];

test('detectChatIntent detects accented, unaccented Vietnamese, and *action* syntax', () => {
  assert.equal(detectChatIntent('Bạn đánh gà quá đi').intent, 'taunt');
  assert.equal(detectChatIntent('ban danh yeu qua ez').intent, 'taunt');
  assert.equal(detectChatIntent('Năn nỉ nhẹ tay chút nha').intent, 'plead');
  assert.equal(detectChatIntent('cho xin mot nuoc nhe').intent, 'plead');
  assert.equal(detectChatIntent('Bạn đánh sắc sảo và xinh lắm!').intent, 'compliment');
  assert.equal(detectChatIntent('khen em gioi that day').intent, 'compliment');

  const act = detectChatIntent('*mỉm cười và rót thêm tách trà*');
  assert.equal(act.isAction, true);
  assert.equal(act.intent, 'action');

  const bracket = detectChatIntent('[nhìn thẳng vào mắt cô ấy]');
  assert.equal(bracket.isAction, true);
  assert.equal(bracket.intent, 'action');

  assert.equal(detectChatIntent('Hôm nay trời mát nhỉ').intent, 'casual');
});

test('analyzePlayerChat changes mood and affection based on intent', () => {
  const taunt = analyzePlayerChat(baseWaifu, 'Đánh non quá noob ơi');
  assert.ok(['hurt', 'annoyed'].includes(taunt.mood.type));
  assert.equal(taunt.mood.turnsLeft, 2);
  assert.equal(taunt.affectionDelta, -1);
  assert.ok(taunt.reply.length > 0);

  const comp = analyzePlayerChat(baseWaifu, 'Cô sắc sảo và tuyệt vời thật đấy');
  assert.ok(['hyped', 'flustered'].includes(comp.mood.type));
  assert.equal(comp.affectionDelta, 2);

  const plead = analyzePlayerChat(baseWaifu, 'Năn nỉ nhẹ tay cho anh một nước');
  assert.equal(plead.mood.type, 'flustered');
  assert.equal(plead.affectionDelta, 1);
});

test('getRelationshipStatus maps 5 relationship milestones accurately', () => {
  const s1 = getRelationshipStatus(baseWaifu, 0);
  assert.equal(s1.levels.length, 5);
  assert.equal(s1.current.level, 1);
  assert.ok(s1.next !== null);

  const sMid = getRelationshipStatus(baseWaifu, 100);
  assert.ok(sMid.current.level >= 2 && sMid.current.level <= 4);
  assert.ok(sMid.progressPct >= 0 && sMid.progressPct <= 100);

  const sMax = getRelationshipStatus(baseWaifu, 999);
  assert.equal(sMax.current.level, 5);
  assert.equal(sMax.next, null);
  assert.equal(sMax.progressPct, 100);
});

test('computeAffectionDelta scales cleanly while difficulty never changes AI ELO', () => {
  const easy = computeAffectionDelta('win', 'easy', 20);
  const standard = computeAffectionDelta('win', 'standard', 20);
  const pressure = computeAffectionDelta('win', 'pressure', 20);
  const deadly = computeAffectionDelta('win', 'deadly', 20);

  assert.ok(easy < standard);
  assert.ok(standard < pressure);
  assert.ok(pressure < deadly);

  (['easy', 'standard', 'pressure', 'deadly'] as const).forEach((d) => {
    const cfg = getDifficultyConfig(d);
    assert.equal(cfg.eloDelta, 0);
    assert.equal(cfg.blunderMult, 1.0);
  });

  const quickLoss = computeAffectionDelta('lose', 'standard', 3);
  const longLoss = computeAffectionDelta('lose', 'standard', 20);
  assert.ok(quickLoss < longLoss);
});

test('applyAffectionGain unlocks newly crossed milestones', () => {
  const res = applyAffectionGain(
    baseWaifu,
    { affection: 0, unlockedLevels: [1], unlockedEvents: [], eventLog: [] },
    90
  );
  assert.equal(res.nextProgress.affection, 90);
  assert.ok(res.newlyUnlocked.some((m) => m.level === 2));
  assert.ok(res.nextProgress.unlockedLevels.includes(2));
});

test('tryTriggerMidGameEvent respects minimum move count and cooldown', () => {
  const calm = createCalmMood();
  assert.equal(tryTriggerMidGameEvent(baseWaifu, 3, 0, 'standard', calm, undefined, () => 0), null);
  assert.equal(tryTriggerMidGameEvent(baseWaifu, 8, 2, 'standard', calm, undefined, () => 0), null);
  const ev = tryTriggerMidGameEvent(baseWaifu, 8, 0, 'standard', calm, undefined, () => 0);
  assert.ok(ev !== null);
  assert.ok(ev.title.length > 0);
});

test('tickMoodAndEvent decrements counters and clears expired states', () => {
  const ev = baseWaifu.midGameEvents?.[0];
  assert.ok(ev);
  const mood = getMoodPreset('hurt', 2);
  const active = { event: ev, turnsLeft: 1, triggeredAtMove: 6 };

  const step1 = tickMoodAndEvent(mood, active, 2);
  assert.equal(step1.nextMood.type, 'hurt');
  assert.equal(step1.nextMood.turnsLeft, 1);
  assert.equal(step1.nextActiveEvent, null);
  assert.equal(step1.nextCooldownLeft, 1);

  const step2 = tickMoodAndEvent(step1.nextMood, step1.nextActiveEvent, step1.nextCooldownLeft);
  assert.equal(step2.nextMood.type, 'calm');
  assert.equal(step2.nextCooldownLeft, 0);
});

test('mood presets apply exact ELO deltas and composeAiModifiers ignores difficulty ELO', () => {
  assert.equal(getMoodPreset('calm', 0).eloDelta, 0);
  assert.equal(getMoodPreset('hyped', 2).eloDelta, 120);
  assert.equal(getMoodPreset('hurt', 2).eloDelta, 160);
  assert.equal(getMoodPreset('annoyed', 2).eloDelta, 160);
  assert.equal(getMoodPreset('flustered', 2).eloDelta, -180);

  const ev = {
    id: 'test',
    title: 'Test',
    description: 'Test',
    dialogue: 'Test',
    effectType: 'focus_drop' as const,
    eloDelta: -100,
    durationTurns: 2,
    attackBias: 15
  };

  const mods = composeAiModifiers('deadly', getMoodPreset('annoyed', 2), {
    event: ev,
    turnsLeft: 2,
    triggeredAtMove: 8
  });
  assert.equal(mods.eloDelta, 160 + ev.eloDelta);
  assert.equal(mods.blunderMult, 1.0);
  assert.equal(mods.attackBias, 48 + ev.attackBias);

  const eff = computeEffectiveElo(1450, getMoodPreset('hurt', 2), null);
  assert.equal(eff.baseElo, 1450);
  assert.equal(eff.delta, 160);
  assert.equal(eff.effectiveElo, 1610);
});

test('border presets map all 6 ELO tiers and suggest from .txt metadata', () => {
  assert.equal(ELO_BORDER_PRESETS.length, 6);
  assert.equal(getBorderPresetForElo(750).id, 'elo-bronze');
  assert.equal(getBorderPresetForElo(1200).id, 'elo-silver');
  assert.equal(getBorderPresetForElo(1500).id, 'elo-gold');
  assert.equal(getBorderPresetForElo(1850).id, 'elo-emerald');
  assert.equal(getBorderPresetForElo(2100).id, 'elo-amethyst');
  assert.equal(getBorderPresetForElo(2350).id, 'elo-grandmaster');

  assert.equal(suggestBorderPresetFromTxt(1200, 'hoàng gia vàng').id, 'elo-gold');
  assert.equal(suggestBorderPresetFromTxt(1200, 'elo-grandmaster').id, 'elo-grandmaster');
  assert.equal(suggestBorderPresetFromTxt(1800, '', 'Chiến thuật', 'Sắc lạnh').id, 'elo-emerald');
  assert.equal(suggestBorderPresetFromTxt(1500).id, 'elo-gold');
});

test('parseWaifuTxt parses v2 SAMPLE_WAIFU_TXT, BORDER_STYLE, and stays backward-compatible with v1', () => {
  const v2 = parseWaifuTxt(SAMPLE_WAIFU_TXT);
  assert.ok(v2.name.length > 0);
  assert.ok(typeof v2.eventChance === 'number');
  assert.ok(typeof v2.eventCooldown === 'number');
  assert.equal(v2.relationshipLevels?.length, 5);
  assert.ok((v2.midGameEvents?.length ?? 0) >= 3);
  assert.ok((v2.chatDialogues?.CHAT_TAUNT?.length ?? 0) >= 1);
  assert.ok(v2.endEvents?.WIN && v2.endEvents?.LOSE && v2.endEvents?.DRAW);

  const v1 = parseWaifuTxt(`
NAME: Old Bot
ELO: 1100
ROLE: Học trò
BORDER_STYLE: vàng hoàng gia
[DIALOGUE_START]
Chào bạn!
[DIALOGUE_WIN]
Thắng rồi!
`);
  assert.equal(v1.name, 'Old Bot');
  assert.equal(v1.elo, 1100);
  assert.equal(v1.borderStyle, 'vàng hoàng gia');
  assert.deepEqual(v1.dialogues.START, ['Chào bạn!']);
  assert.deepEqual(v1.dialogues.WIN, ['Thắng rồi!']);
});

test('mindgame bluff triggers only under pressure and evaluates truthfulness accurately', () => {
  // Too early or not under pressure -> null
  assert.equal(tryCreateBluffPrompt(baseWaifu, -400, 3, 4, 0, () => 0), null);
  assert.equal(tryCreateBluffPrompt(baseWaifu, 50, 0, 12, 0, () => 0), null);
  assert.equal(tryCreateBluffPrompt(baseWaifu, -300, 3, 12, 2, () => 0), null);

  const prompt = tryCreateBluffPrompt(baseWaifu, -280, 2, 12, 0, () => 0.1);
  assert.ok(prompt !== null);
  assert.ok(prompt.line.length > 0);

  // Truthfulness checks
  assert.equal(evaluateBluffTruthfulness('kingside', 'g5', false, false, false), true);
  assert.equal(evaluateBluffTruthfulness('kingside', 'b4', false, false, false), false);
  assert.equal(evaluateBluffTruthfulness('queenside', 'a3', false, false, false), true);
  assert.equal(evaluateBluffTruthfulness('center', 'e5', false, false, false), true);
  assert.equal(evaluateBluffTruthfulness('trap', 'c3', true, false, false), true);
  assert.equal(evaluateBluffTruthfulness('trap', 'c3', false, false, false), false);

  const info = finalizeBluffInfo(
    { zone: 'kingside', label: 'Cánh Vua', line: 'Sắp đánh cánh vua!' },
    'Rb8',
    'b8',
    false,
    false,
    false
  );
  assert.equal(info.truthful, false);
  assert.equal(info.actualMoveSan, 'Rb8');
});

test('fractured states trigger on taunt or blunder streaks and heal properly', () => {
  let prog = { affection: 20, unlockedLevels: [1], unlockedEvents: [], eventLog: [] };

  // 3 continuous taunts -> triggers sulking
  const t1 = evaluateFracturedOnChat(prog, 'taunt');
  assert.equal(t1.triggered, null);
  const t2 = evaluateFracturedOnChat(t1.nextProgress, 'taunt');
  assert.equal(t2.triggered, null);
  const t3 = evaluateFracturedOnChat(t2.nextProgress, 'taunt');
  assert.ok(t3.triggered !== null);
  assert.equal(t3.triggered.type, 'sulking');

  // Cannot heal via loss or win WITH blunders
  const badWin = tryHealFracturedOnGameEnd(t3.nextProgress, 'win', 1);
  assert.equal(badWin.healed, null);
  assert.ok(badWin.nextProgress.fracturedState);

  // Heals via clean win with 0 blunders
  const cleanWin = tryHealFracturedOnGameEnd(t3.nextProgress, 'win', 0);
  assert.ok(cleanWin.healed !== null);
  assert.equal(cleanWin.nextProgress.fracturedState, null);

  // Heals via 2 soothing chats
  const s1 = evaluateFracturedOnChat(t3.nextProgress, 'compliment');
  assert.equal(s1.healed, null);
  assert.equal(s1.nextProgress.fracturedState?.healProgress, 1);
  const s2 = evaluateFracturedOnChat(s1.nextProgress, 'plead');
  assert.ok(s2.healed !== null);
  assert.equal(s2.nextProgress.fracturedState, null);

  // 3 consecutive player blunders -> triggers tense
  const b1 = evaluateFracturedOnPlayerBlunder(prog, true);
  const b2 = evaluateFracturedOnPlayerBlunder(b1.nextProgress, true);
  assert.equal(b2.triggered, null);
  const b3 = evaluateFracturedOnPlayerBlunder(b2.nextProgress, true);
  assert.ok(b3.triggered !== null);
  assert.equal(b3.triggered.type, 'tense');
});

test('rematch modes resolve side colors and pick tailored dialogue', () => {
  assert.equal(resolveRematchSide('revenge', 'w'), 'w');
  assert.equal(resolveRematchSide('revenge', 'b'), 'b');
  assert.equal(resolveRematchSide('swap', 'w'), 'b');
  assert.equal(resolveRematchSide('swap', 'b'), 'w');
  assert.equal(resolveRematchSide('yield', 'w'), 'b');
  assert.equal(resolveRematchSide('yield', 'b'), 'b');

  const custom = {
    ...baseWaifu,
    rematchLines: [
      'revenge | win | Phục thù ngay à? Nhận kèo!',
      'swap | loss | Đổi bên thử xem!'
    ]
  };
  assert.equal(pickRematchLine(custom, 'revenge', 'win'), 'Phục thù ngay à? Nhận kèo!');
  assert.equal(pickRematchLine(custom, 'swap', 'loss'), 'Đổi bên thử xem!');
  assert.ok(pickRematchLine(baseWaifu, 'yield', 'draw').length > 0);
});

test('computeAiThinkDelayMs respects mood, position factors, floors, caps, and bluff label', () => {
  const fixed = () => 0.5;
  const calmBook = computeAiThinkDelayMs({
    paceMode: 'normal',
    mood: 'calm',
    isBook: true,
    rng: fixed
  });
  assert.ok(calmBook.totalMs >= PACE_MODE_CONFIG.normal.minFloorMs);
  assert.ok(calmBook.totalMs <= PACE_MODE_CONFIG.normal.maxCapMs);
  assert.equal(calmBook.slideMs, 320);

  const checkFlustered = computeAiThinkDelayMs({
    paceMode: 'normal',
    mood: 'flustered',
    isInCheck: true,
    rng: fixed
  });
  assert.ok(checkFlustered.totalMs > calmBook.totalMs);
  assert.ok(checkFlustered.label.includes('bối rối'));

  const fastBook = computeAiThinkDelayMs({
    paceMode: 'fast',
    mood: 'hyped',
    isBook: true,
    rng: fixed
  });
  const slowTense = computeAiThinkDelayMs({
    paceMode: 'slow',
    mood: 'calm',
    fractured: true,
    isTenseOrImbalanced: true,
    rng: fixed
  });
  assert.ok(fastBook.totalMs >= PACE_MODE_CONFIG.fast.minFloorMs);
  assert.ok(slowTense.totalMs > fastBook.totalMs);
  assert.ok(slowTense.slideMs > fastBook.slideMs);

  const bluffDelay = computeAiThinkDelayMs({
    paceMode: 'normal',
    mood: 'calm',
    isBluff: true,
    rng: fixed
  });
  assert.ok(bluffDelay.label.includes('ấp ủ'));
});

test('square texture, contrast, rgba helpers and presets work cleanly', () => {
  assert.equal(buildSquareTextureImage('flat', true), undefined);
  assert.ok(buildSquareTextureImage('wood', true)?.includes('repeating-linear-gradient'));
  assert.ok(buildSquareTextureImage('marble', false)?.includes('linear-gradient'));
  assert.ok(buildSquareTextureImage('dots', true)?.includes('radial-gradient'));
  assert.ok(buildSquareTextureImage('gloss', true)?.includes('linear-gradient'));

  assert.equal(getAutoContrastColor('#ffffff'), '#1e2433');
  assert.equal(getAutoContrastColor('#0b0e17'), '#f1f5f9');
  assert.equal(hexToRgba('#fff', 0.5), 'rgba(255, 255, 255, 0.5)');
  assert.equal(hexToRgba('#7c6af6', 2), 'rgba(124, 106, 246, 1)');

  assert.equal(BOARD_SKIN_PRESETS.length, 11);
  assert.ok(BOARD_SKIN_PRESETS.some((p) => p.id === 'black_gold_marble'));
  assert.ok(BOARD_SKIN_PRESETS.some((p) => p.id === 'frosted_glass'));
  assert.equal(PAGE_BG_PRESETS.length, 6);

  const parsed = parseWaifuTxt('NAME: Test\nELO: 1500\nROLE: Bot\nPAGE_BG: rainy_night');
  assert.equal(parsed.pageBgPreset, 'rainy_night');
});

test('piece skin presets cover 6 vector sets and normalize hybrid/fallback cleanly', () => {
  assert.equal(PIECE_SKIN_PRESETS.length, 6);
  assert.deepEqual(
    PIECE_SKIN_PRESETS.map((p) => p.id),
    ['classic', 'neo', 'gothic', 'minimal', 'brass_ivory', 'glass']
  );

  const hybrid = normalizeSkinConfig({
    piecePreset: 'neo',
    customPieces: { wQ: 'idb:q' }
  });
  assert.equal(hybrid.piecePreset, 'neo');
  assert.equal(hybrid.customPieces?.wQ, 'idb:q');

  const fallback = normalizeSkinConfig({
    piecePreset: 'invalid' as unknown as 'classic'
  });
  assert.equal(fallback.piecePreset, 'classic');
});
