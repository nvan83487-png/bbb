import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACTION_TONES_LIST,
  DEFAULT_ACTION_MENU,
  DEFAULT_SPEECH_MENU,
  SPEECH_TONES_LIST,
  getNewlyUnlockedMenuIds,
  isMenuItemUnlocked
} from '../data/interactionMenus';
import {
  PLAYER_CLASSES,
  applyClassToChatAffection,
  applyClassToEndGameAffection,
  getClassBluffRevealChance,
  getClassEventBoost,
  getClassFracturedResistChance,
  getClassMistakePenaltyFactor,
  getClassMoodTurnMod,
  getClassSoothingHealGoal
} from './playerClasses';
import {
  formatWaifuTxt,
  parseWaifuTxt,
  validateWaifuTxtDetailed
} from './waifuParser';
import {
  buildSingleWaifuJson,
  collectWaifuMediaRefs,
  parseSingleWaifuJson,
  resolveWaifuVisuals
} from './waifuSkins';
import { DEFAULT_WAIFUS } from '../data/defaultWaifus';
import type { WaifuCharacter } from '../types/chess';

test('interaction menus cover all required tones and counts', () => {
  assert.ok(DEFAULT_SPEECH_MENU.length >= 20, `speech menu count ${DEFAULT_SPEECH_MENU.length}`);
  assert.ok(DEFAULT_ACTION_MENU.length >= 20, `action menu count ${DEFAULT_ACTION_MENU.length}`);

  const speechTones = new Set(DEFAULT_SPEECH_MENU.map((i) => i.tone));
  for (const t of SPEECH_TONES_LIST) {
    if (t === 'all') continue;
    assert.ok(speechTones.has(t), `missing speech tone: ${t}`);
  }

  const actionTones = new Set(DEFAULT_ACTION_MENU.map((i) => i.tone));
  for (const t of ACTION_TONES_LIST) {
    if (t === 'all') continue;
    assert.ok(actionTones.has(t), `missing action tone: ${t}`);
  }
});

test('interaction menu tier gating and fractured-only unlocks', () => {
  const lvl1Item = DEFAULT_SPEECH_MENU.find((i) => (i.unlockLevel ?? 1) === 1 && !i.fracturedOnly);
  const lvl4Item = DEFAULT_SPEECH_MENU.find((i) => (i.unlockLevel ?? 1) >= 4 && !i.fracturedOnly);
  const fracItem = [...DEFAULT_SPEECH_MENU, ...DEFAULT_ACTION_MENU].find((i) => i.fracturedOnly);

  assert.ok(lvl1Item);
  assert.ok(lvl4Item);
  assert.ok(fracItem);

  assert.equal(isMenuItemUnlocked(lvl1Item, 1, null).unlocked, true);
  assert.equal(isMenuItemUnlocked(lvl4Item, 2, null).unlocked, false);
  assert.equal(isMenuItemUnlocked(lvl4Item, 4, null).unlocked, true);

  assert.equal(isMenuItemUnlocked(fracItem, 5, null).unlocked, false);
  assert.equal(
    isMenuItemUnlocked(fracItem, 1, {
      type: 'sulking',
      label: 'Dỗi',
      reason: 'test',
      reliefGoal: 'dỗ',
      healProgress: 0,
      triggeredAt: Date.now()
    }).unlocked,
    true
  );

  const newly = getNewlyUnlockedMenuIds(DEFAULT_SPEECH_MENU, 4, null, []);
  assert.ok(newly.includes(lvl4Item.id));
  assert.equal(getNewlyUnlockedMenuIds(DEFAULT_SPEECH_MENU, 4, null, newly).length, 0);
});

test('all 5 player classes apply expected passive modifiers', () => {
  assert.equal(PLAYER_CLASSES.length, 5);

  // Empath: +25% chat affection, healGoal=1
  const empathChat = applyClassToChatAffection('empath', 4, false);
  assert.equal(empathChat.delta, 5);
  assert.equal(getClassSoothingHealGoal('empath'), 1);

  // Mindgamer: taunt/mindgame no loss, bluff reveal 35%, +5 win bonus vs bluff
  assert.equal(applyClassToChatAffection('mindgamer', -2, true).delta, 0);
  assert.equal(getClassBluffRevealChance('mindgamer'), 0.35);
  const mgEnd = applyClassToEndGameAffection('mindgamer', 10, {
    outcome: 'win',
    playerBlunderCount: 1,
    hadBluff: true,
    isRematch: false
  });
  assert.equal(mgEnd.delta, 15);

  // Charmer: +20% end-game win/draw/rematch, +8% event boost, +1 hyped turn
  const chEnd = applyClassToEndGameAffection('charmer', 10, {
    outcome: 'win',
    playerBlunderCount: 1,
    hadBluff: false,
    isRematch: false
  });
  assert.equal(chEnd.delta, 12);
  assert.equal(getClassEventBoost('charmer'), 0.08);
  assert.equal(getClassMoodTurnMod('charmer', 'hyped'), 1);

  // Stoic: 40% fractured resist, -1 annoyed turn
  assert.equal(getClassFracturedResistChance('stoic'), 0.4);
  assert.equal(getClassMoodTurnMod('stoic', 'annoyed'), -1);

  // Tactician: 0.65 minor mistake penalty factor, +6 clean win bonus
  assert.equal(getClassMistakePenaltyFactor('tactician'), 0.65);
  const tacEnd = applyClassToEndGameAffection('tactician', 10, {
    outcome: 'win',
    playerBlunderCount: 0,
    hadBluff: false,
    isRematch: false
  });
  assert.equal(tacEnd.delta, 16);
});

test('.txt parser round-trips [SPEECH_MENU], [ACTION_MENU], [SKIN: ...] and warns on missing local media', () => {
  const sample = `
NAME: Test Waifu
ELO: 2150
ROLE: Kỳ thủ kiểm thử

[DIALOGUE_START]
Xin chào anh.

[SPEECH_MENU]
Châm chọc nhẹ | Anh đi nước đó chắc tay thật đấy? | tease | 1 | teasing | 1 | bluff+5

[ACTION_MENU]
Rót trà | *rót tách trà nóng đẩy nhẹ về phía đối phương* | intimate | 2 | flustered | 2

[SKIN: Dạ hội ánh trăng]
SKIN_ACCENT: #d8c29d
SKIN_ARTWORK: local/moonlight_9x16.png
SKIN_AVATAR: idb:avatar-moonlight
`;
  const parsed = parseWaifuTxt(sample);
  assert.equal(parsed.name, 'Test Waifu');
  assert.equal(parsed.elo, 2150);
  assert.equal(parsed.speechMenu?.length, 1);
  assert.equal(parsed.actionMenu?.length, 1);
  assert.equal(parsed.skins?.length, 1);
  assert.equal(parsed.skins?.[0].name, 'Dạ hội ánh trăng');
  assert.equal(parsed.skins?.[0].accentColor, '#d8c29d');

  const val = validateWaifuTxtDetailed(sample);
  assert.equal(val.valid, true);
  assert.ok(
    val.issues.some((i) => i.severity === 'warning' && i.message.includes('local/moonlight_9x16.png')),
    'expected warning for unattached local artwork path'
  );

  const exported = formatWaifuTxt({ ...parsed, id: 't1', avatar: '' });
  assert.ok(exported.includes('[SPEECH_MENU]'));
  assert.ok(exported.includes('[ACTION_MENU]'));
  assert.ok(exported.includes('[SKIN: Dạ hội ánh trăng]'));
});

test('resolveWaifuVisuals separates 9:16 artwork from 1:1 avatar and single-waifu JSON round-trips', () => {
  const base: WaifuCharacter = {
    ...DEFAULT_WAIFUS[0],
    avatar: 'idb:avatar-1x1',
    artworkImage: 'idb:artwork-9x16',
    activeSkinId: 's-gala',
    skins: [
      {
        id: 'default',
        name: 'Mặc định',
        isDefault: true,
        avatarImage: 'idb:avatar-1x1',
        artworkImage: 'idb:artwork-9x16'
      },
      {
        id: 's-gala',
        name: 'Dạ hội',
        artworkImage: 'idb:gala-9x16'
        // avatarImage intentionally omitted -> must stay 1:1 waifu avatar, NOT 9:16 artwork
      }
    ]
  };
  const vis = resolveWaifuVisuals(base);
  assert.equal(vis.artworkRef, 'idb:gala-9x16');
  assert.equal(vis.avatarRef, 'idb:avatar-1x1');

  const allRefs = collectWaifuMediaRefs(base);
  assert.ok(allRefs.includes('idb:gala-9x16'));
  assert.ok(allRefs.includes('idb:artwork-9x16'));
  assert.ok(allRefs.includes('idb:avatar-1x1'));

  const json = buildSingleWaifuJson(base, { 'idb:gala-9x16': 'data:image/png;base64,AAAA' });
  const parsed = parseSingleWaifuJson(json);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.character?.name, base.name);
  assert.equal(parsed.media?.['idb:gala-9x16'], 'data:image/png;base64,AAAA');
});
