import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACHIEVEMENTS,
  createDefaultAchievementState,
  evaluateAchievements,
  getAchievementSummary,
  normalizeAchievementState,
  normalizePlayerProfile
} from './achievements';

test('defines exactly 100 unique achievements across all 6 categories', () => {
  assert.equal(ACHIEVEMENTS.length, 100);
  const ids = new Set(ACHIEVEMENTS.map((a) => a.id));
  assert.equal(ids.size, 100);

  const byCat: Record<string, number> = {};
  for (const a of ACHIEVEMENTS) {
    byCat[a.category] = (byCat[a.category] ?? 0) + 1;
  }
  assert.equal(byCat.tactics, 20);
  assert.equal(byCat.elo, 16);
  assert.equal(byCat.mindgame, 16);
  assert.equal(byCat.relationship, 16);
  assert.equal(byCat.events, 16);
  assert.equal(byCat.discipline, 16);
});

test('evaluateAchievements unlocks milestones once and preserves timestamps', () => {
  const s0 = createDefaultAchievementState();
  const r1 = evaluateAchievements(
    s0,
    (d) => {
      d.totalMovesPlayed += 1;
      d.wins += 1;
      d.winsVs3000 += 1;
      d.brilliantMoves += 1;
      d.enPassants += 1;
    },
    '2026-12-23T10:00:00.000Z'
  );
  assert.ok(r1.newlyUnlocked.some((a) => a.id === 'tac_01'));
  assert.ok(r1.newlyUnlocked.some((a) => a.id === 'elo_01'));
  assert.ok(r1.newlyUnlocked.some((a) => a.id === 'elo_09'));
  assert.ok(r1.newlyUnlocked.some((a) => a.id === 'tac_12'));
  assert.ok(r1.newlyUnlocked.some((a) => a.id === 'tac_05'));
  assert.equal(r1.nextState.unlocked.tac_01, '2026-12-23T10:00:00.000Z');

  // Re-evaluating with no new threshold must not re-unlock
  const r2 = evaluateAchievements(r1.nextState, undefined, '2026-12-24T10:00:00.000Z');
  assert.equal(r2.newlyUnlocked.length, 0);
  assert.equal(r2.nextState.unlocked.tac_01, '2026-12-23T10:00:00.000Z');

  const summary = getAchievementSummary(r2.nextState);
  assert.equal(summary.total, 100);
  assert.equal(summary.unlockedCount, r1.newlyUnlocked.length);
  assert.ok(summary.percent > 0);
});

test('normalizers clamp malformed profile and achievement payloads safely', () => {
  const prof = normalizePlayerProfile({ name: '   ', age: '1234567890' });
  assert.equal(prof.name, 'Kỳ thủ ẩn danh');
  assert.equal(prof.age.length, 8);
  assert.equal(prof.borderPresetId, 'brass');

  const ach = normalizeAchievementState({
    unlocked: { tac_01: '2026-12-23T00:00:00.000Z' },
    stats: { wins: -5, uniqueOpponentsBeatenIds: ['a', 'a', 'b'] } as never
  });
  assert.equal(ach.stats.wins, 0);
  assert.deepEqual(ach.stats.uniqueOpponentsBeatenIds, ['a', 'b']);
  assert.equal(ach.unlocked.tac_01, '2026-12-23T00:00:00.000Z');
});
