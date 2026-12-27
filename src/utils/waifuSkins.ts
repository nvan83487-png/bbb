import type { WaifuCharacter, WaifuSkinConfig } from '../types/chess';

export function createDefaultSkinForWaifu(waifu: WaifuCharacter): WaifuSkinConfig {
  return {
    id: 'default',
    name: 'Mặc định',
    isDefault: true,
    artworkImage: waifu.artworkImage || '',
    artworkPosX: waifu.artworkPosX ?? 50,
    artworkPosY: waifu.artworkPosY ?? 20,
    artworkScale: waifu.artworkScale ?? 1,
    avatarImage: waifu.avatar || '',
    accentColor: waifu.accentColor || '#c8a96e',
    frameBorderColor: 'rgba(235, 228, 214, 0.14)',
    recommendedPageBgPreset: waifu.pageBgPreset || undefined,
    recommendedBoardPreset: undefined,
    recommendedPiecePreset: undefined,
    cgImages: waifu.cgImages ? { ...waifu.cgImages } : undefined,
    dialogueToneLabel: 'Nguyên bản',
    unlockLevel: 1
  };
}

export function getWaifuSkins(waifu: WaifuCharacter): WaifuSkinConfig[] {
  const baseDefault = createDefaultSkinForWaifu(waifu);
  const existing = Array.isArray(waifu.skins) ? waifu.skins : [];
  if (existing.length === 0) return [baseDefault];

  const hasDefault = existing.some((s) => s.id === 'default' || s.isDefault);
  if (hasDefault) {
    return existing.map((s) =>
      s.id === 'default' || s.isDefault
        ? {
            ...baseDefault,
            ...s,
            id: s.id || 'default',
            name: s.name || 'Mặc định',
            isDefault: true,
            artworkImage: s.artworkImage || baseDefault.artworkImage,
            avatarImage: s.avatarImage || baseDefault.avatarImage
          }
        : s
    );
  }
  return [baseDefault, ...existing];
}

export function getActiveWaifuSkin(waifu: WaifuCharacter): WaifuSkinConfig {
  const skins = getWaifuSkins(waifu);
  if (waifu.activeSkinId) {
    const found = skins.find((s) => s.id === waifu.activeSkinId);
    if (found) return found;
  }
  return skins[0];
}

export interface ResolvedWaifuVisuals {
  activeSkin: WaifuSkinConfig;
  avatarRef: string; // 1:1 avatar (list / topbar / chat / mobile header)
  artworkRef: string; // 9:16 portrait artwork (character detail view)
  artworkPosX: number;
  artworkPosY: number;
  artworkScale: number;
  accentColor: string;
  frameBorderColor?: string;
  cgWin?: string;
  cgLose?: string;
  cgDraw?: string;
}

/**
 * Resolves the effective visuals for a character while strictly keeping
 * 9:16 detail artwork separate from the 1:1 avatar used in lists/topbar/chat.
 */
export function resolveWaifuVisuals(waifu: WaifuCharacter): ResolvedWaifuVisuals {
  const active = getActiveWaifuSkin(waifu);
  const isCustomActive = Boolean(active && !active.isDefault && active.id !== 'default');

  const avatarRef =
    (isCustomActive && active.avatarImage ? active.avatarImage : '') ||
    waifu.avatar ||
    '';

  const artworkRef =
    (isCustomActive && active.artworkImage ? active.artworkImage : '') ||
    active.artworkImage ||
    waifu.artworkImage ||
    '';

  const artworkPosX =
    typeof active.artworkPosX === 'number'
      ? Math.max(0, Math.min(100, active.artworkPosX))
      : typeof waifu.artworkPosX === 'number'
        ? Math.max(0, Math.min(100, waifu.artworkPosX))
        : 50;

  const artworkPosY =
    typeof active.artworkPosY === 'number'
      ? Math.max(0, Math.min(100, active.artworkPosY))
      : typeof waifu.artworkPosY === 'number'
        ? Math.max(0, Math.min(100, waifu.artworkPosY))
        : 20;

  const artworkScale =
    typeof active.artworkScale === 'number'
      ? Math.max(1, Math.min(2, active.artworkScale))
      : typeof waifu.artworkScale === 'number'
        ? Math.max(1, Math.min(2, waifu.artworkScale))
        : 1;

  return {
    activeSkin: active,
    avatarRef,
    artworkRef,
    artworkPosX,
    artworkPosY,
    artworkScale,
    accentColor: active.accentColor || waifu.accentColor || '#c8a96e',
    frameBorderColor: active.frameBorderColor || undefined,
    cgWin: active.cgImages?.WIN || waifu.cgImages?.WIN,
    cgLose: active.cgImages?.LOSE || waifu.cgImages?.LOSE,
    cgDraw: active.cgImages?.DRAW || waifu.cgImages?.DRAW
  };
}

export function duplicateWaifuSkin(
  skin: WaifuSkinConfig,
  existingNames: string[]
): WaifuSkinConfig {
  let candidate = `${skin.name} (Bản sao)`;
  let counter = 2;
  const set = new Set(existingNames.map((n) => n.toLowerCase()));
  while (set.has(candidate.toLowerCase())) {
    candidate = `${skin.name} (Bản sao ${counter})`;
    counter += 1;
  }
  return {
    ...skin,
    id: `skin-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    name: candidate,
    isDefault: false,
    cgImages: skin.cgImages ? { ...skin.cgImages } : undefined,
    missingMediaRefs: skin.missingMediaRefs ? [...skin.missingMediaRefs] : undefined
  };
}

export function collectWaifuMediaRefs(waifu: WaifuCharacter): string[] {
  const refs: string[] = [];
  if (waifu.avatar) refs.push(waifu.avatar);
  if (waifu.artworkImage) refs.push(waifu.artworkImage);
  if (waifu.cgImages?.WIN) refs.push(waifu.cgImages.WIN);
  if (waifu.cgImages?.LOSE) refs.push(waifu.cgImages.LOSE);
  if (waifu.cgImages?.DRAW) refs.push(waifu.cgImages.DRAW);
  waifu.relationshipLevels?.forEach((lv) => {
    if (lv.cgImage) refs.push(lv.cgImage);
  });
  Object.values(waifu.endEvents ?? {}).forEach((ev) => {
    if (ev?.cgImage) refs.push(ev.cgImage);
  });
  waifu.skins?.forEach((sk) => {
    if (sk.artworkImage) refs.push(sk.artworkImage);
    if (sk.avatarImage) refs.push(sk.avatarImage);
    if (sk.cgImages?.WIN) refs.push(sk.cgImages.WIN);
    if (sk.cgImages?.LOSE) refs.push(sk.cgImages.LOSE);
    if (sk.cgImages?.DRAW) refs.push(sk.cgImages.DRAW);
  });
  return refs;
}

export interface SingleWaifuExportPayload {
  format: 'waifu-chess-character-v1';
  exportedAt: string;
  character: WaifuCharacter;
  media: Record<string, string>;
}

export function buildSingleWaifuJson(
  waifu: WaifuCharacter,
  mediaMap: Record<string, string>
): string {
  const refs = new Set(collectWaifuMediaRefs(waifu));
  const media: Record<string, string> = {};
  for (const ref of refs) {
    if (ref.startsWith('idb:') && mediaMap[ref]) {
      media[ref] = mediaMap[ref];
    }
  }
  const payload: SingleWaifuExportPayload = {
    format: 'waifu-chess-character-v1',
    exportedAt: new Date().toISOString(),
    character: waifu,
    media
  };
  return JSON.stringify(payload, null, 2);
}

export function parseSingleWaifuJson(rawJson: string): {
  ok: boolean;
  character?: WaifuCharacter;
  media?: Record<string, string>;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<SingleWaifuExportPayload> & Partial<WaifuCharacter>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Tệp JSON nhân vật không hợp lệ.' };
    }
    if (parsed.format === 'waifu-chess-character-v1' && parsed.character && parsed.character.name) {
      return {
        ok: true,
        character: parsed.character,
        media: parsed.media && typeof parsed.media === 'object' ? parsed.media : {}
      };
    }
    if (typeof parsed.name === 'string' && parsed.name.trim() && parsed.dialogues) {
      return {
        ok: true,
        character: parsed as WaifuCharacter,
        media: {}
      };
    }
    return { ok: false, error: 'Thiếu dữ liệu nhân vật (tên hoặc lời thoại).' };
  } catch {
    return { ok: false, error: 'Không thể đọc tệp JSON nhân vật.' };
  }
}
