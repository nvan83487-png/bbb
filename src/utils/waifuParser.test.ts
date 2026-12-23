import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseWaifuTxt,
  formatWaifuTxt,
  validateWaifuDraft,
  validateWaifuTxtDetailed,
  formatTxtValidationReport,
  pickDialogueLine
} from './waifuParser';
import { SAMPLE_WAIFU_TXT, DEFAULT_WAIFUS } from '../data/defaultWaifus';

test('parseWaifuTxt extracts metadata and 10+ dialogue lines per category from sample', () => {
  const draft = parseWaifuTxt(SAMPLE_WAIFU_TXT);

  assert.ok(draft.name.includes('Selene'));
  assert.equal(draft.elo, 1450);
  assert.equal(draft.role, 'Nữ Hoàng Bạc');
  assert.ok(draft.dialogues.START.length >= 10);
  assert.ok(draft.dialogues.PLAYER_GOOD_MOVE.length >= 10);
  assert.ok(draft.dialogues.PLAYER_BLUNDER.length >= 10);
  assert.ok(draft.dialogues.CHECK.length >= 10);
  assert.ok(draft.dialogues.CAPTURE.length >= 10);
  assert.ok(draft.dialogues.WIN.length >= 10);
  assert.ok(draft.dialogues.LOSE.length >= 10);
  assert.ok(draft.dialogues.DRAW.length >= 10);
});

test('all default Waifus have at least 10 unique lines per situation', () => {
  for (const w of DEFAULT_WAIFUS) {
    for (const key of [
      'START',
      'PLAYER_GOOD_MOVE',
      'PLAYER_BLUNDER',
      'CHECK',
      'CAPTURE',
      'WIN',
      'LOSE',
      'DRAW'
    ] as const) {
      const lines = w.dialogues[key];
      assert.ok(lines.length >= 10, `${w.name} ${key} has only ${lines.length} lines`);
      assert.equal(new Set(lines).size, lines.length, `${w.name} ${key} has duplicate lines`);
    }
  }
});

test('parseWaifuTxt clamps extreme ELO values to 3000 and ignores comment lines', () => {
  const raw = `
    # comment line
    NAME: Test Queen
    ELO: 9999
    ROLE: Champion
    [DIALOGUE_START]
    # skip me
    - Hello challenger!
  `;
  const draft = parseWaifuTxt(raw);
  assert.equal(draft.name, 'Test Queen');
  assert.equal(draft.elo, 3000);
  assert.deepEqual(draft.dialogues.START, ['Hello challenger!']);
});

test('formatWaifuTxt round-trips cleanly through parseWaifuTxt', () => {
  const original = DEFAULT_WAIFUS[0];
  const txt = formatWaifuTxt(original);
  const parsed = parseWaifuTxt(txt);

  assert.equal(parsed.name, original.name);
  assert.equal(parsed.elo, original.elo);
  assert.equal(parsed.role, original.role);
  assert.equal(parsed.dialogues.CHECK.length, original.dialogues.CHECK.length);
});

test('validateWaifuDraft rejects missing required fields', () => {
  const invalid = parseWaifuTxt('NAME:\nELO: 100\nROLE:');
  const result = validateWaifuDraft(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.role);

  const valid = parseWaifuTxt('NAME: Hana\nELO: 1350\nROLE: Thủ lĩnh');
  assert.equal(validateWaifuDraft(valid).valid, true);
});

test('validateWaifuTxtDetailed catches line-level errors, warnings, and formats report', () => {
  const broken = `
NAME:
ELO: 3500
ROLE:
[RELATIONSHIP_LEVELS]
1 | Xa lạ
[MID_GAME_EVENTS]
ev1 | Chỉ hai trường
[EVENT_WIN]
Sai dinh dang pipe
[UNKNOWN_BLOCK]
Hello
  `.trim();

  const res = validateWaifuTxtDetailed(broken);
  const errorCount = res.issues.filter((i) => i.severity === 'error').length;
  assert.equal(res.valid, false);
  assert.ok(errorCount >= 3);
  assert.ok(res.issues.some((i) => i.severity === 'error' && i.message.toLowerCase().includes('name')));
  assert.ok(res.issues.some((i) => i.message.includes('ELO') || i.message.includes('3000')));
  assert.ok(res.issues.some((i) => i.line > 0 && i.message.includes('|')));

  const report = formatTxtValidationReport(res.issues, 'broken.txt');
  assert.ok(report.includes('broken.txt'));
  assert.ok(report.includes('Dòng'));
});

test('pickDialogueLine never repeats the immediately previous line', () => {
  const waifu = DEFAULT_WAIFUS[0];
  let prev = '';
  for (let i = 0; i < 30; i++) {
    const picked = pickDialogueLine(waifu, 'START', prev);
    assert.notEqual(picked, prev);
    prev = picked;
  }
});

test('parseWaifuTxt supports optional BLUFF_LINES, FRACTURED_LINES, and REMATCH_LINES blocks', () => {
  const raw = `
NAME: Mira
ELO: 1800
ROLE: Chiến lược gia
[DIALOGUE_START]
Chào anh.
[BLUFF_LINES]
kingside | Sắp mở đòn cánh vua đấy!
trap | Cẩn thận cái bẫy nhé!
[FRACTURED_LINES]
sulking | Tôi đang dỗi rồi đấy.
tense | Đừng mắc lỗi ngớ ngẩn nữa.
[REMATCH_LINES]
revenge | win | Phục thù ngay à?
swap | loss | Đổi bên kiểm chứng!
  `.trim();

  const val = validateWaifuTxtDetailed(raw);
  assert.equal(val.valid, true);
  assert.equal(val.issues.filter((i) => i.message.includes('không quen')).length, 0);

  const draft = parseWaifuTxt(raw);
  assert.equal(draft.bluffLines?.length, 2);
  assert.equal(draft.fracturedLines?.length, 2);
  assert.equal(draft.rematchLines?.length, 2);

  const formatted = formatWaifuTxt({
    id: 'mira-test',
    name: draft.name,
    elo: draft.elo,
    role: draft.role,
    personality: draft.personality,
    description: draft.description,
    avatar: '',
    dialogues: draft.dialogues,
    bluffLines: draft.bluffLines,
    fracturedLines: draft.fracturedLines,
    rematchLines: draft.rematchLines
  });
  const reparsed = parseWaifuTxt(formatted);
  assert.deepEqual(reparsed.bluffLines, draft.bluffLines);
  assert.deepEqual(reparsed.fracturedLines, draft.fracturedLines);
  assert.deepEqual(reparsed.rematchLines, draft.rematchLines);
});
