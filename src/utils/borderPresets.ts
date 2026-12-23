import type { AvatarBorderConfig } from '../types/chess';

export interface BorderPresetDef {
  id: string;
  name: string;
  tierLabel: string;
  minElo: number;
  maxElo: number;
  keywords: string[];
  config: AvatarBorderConfig;
}

export const DEFAULT_BORDER_CONFIG: AvatarBorderConfig = {
  presetId: 'elo-silver',
  color: '#94A3B8',
  width: 2,
  style: 'solid',
  radius: 16,
  glowColor: 'rgba(148, 163, 184, 0.45)',
  glowSize: 10,
  frameImage: '',
  frameScale: 1.24,
  frameOffsetX: 0,
  frameOffsetY: 0
};

export const ELO_BORDER_PRESETS: BorderPresetDef[] = [
  {
    id: 'elo-bronze',
    name: 'Đồng Cổ Tân Thủ',
    tierLabel: 'ELO < 1000',
    minElo: 0,
    maxElo: 999,
    keywords: ['đồng', 'bronze', 'mới', 'tân thủ', 'học trò', 'ngọt ngào', 'dễ thương', 'trẻ trung'],
    config: {
      presetId: 'elo-bronze',
      color: '#B8734B',
      width: 2,
      style: 'solid',
      radius: 16,
      glowColor: 'rgba(184, 115, 75, 0.42)',
      glowSize: 10,
      frameImage: '',
      frameScale: 1.24,
      frameOffsetX: 0,
      frameOffsetY: 0
    }
  },
  {
    id: 'elo-silver',
    name: 'Bạc Tinh Vân',
    tierLabel: 'ELO 1000–1399',
    minElo: 1000,
    maxElo: 1399,
    keywords: ['bạc', 'silver', 'trăng', 'moon', 'dịu dàng', 'thanh lịch', 'điềm tĩnh', 'sương'],
    config: {
      presetId: 'elo-silver',
      color: '#B9C4D8',
      width: 2,
      style: 'solid',
      radius: 16,
      glowColor: 'rgba(185, 196, 216, 0.5)',
      glowSize: 12,
      frameImage: '',
      frameScale: 1.24,
      frameOffsetX: 0,
      frameOffsetY: 0
    }
  },
  {
    id: 'elo-gold',
    name: 'Vàng Hoàng Gia',
    tierLabel: 'ELO 1400–1699',
    minElo: 1400,
    maxElo: 1699,
    keywords: ['vàng', 'gold', 'hoàng gia', 'nữ hoàng', 'royal', 'công chúa', 'sang trọng', 'tự tin'],
    config: {
      presetId: 'elo-gold',
      color: '#D8B36A',
      width: 3,
      style: 'double',
      radius: 16,
      glowColor: 'rgba(216, 179, 106, 0.55)',
      glowSize: 14,
      frameImage: '',
      frameScale: 1.24,
      frameOffsetX: 0,
      frameOffsetY: 0
    }
  },
  {
    id: 'elo-emerald',
    name: 'Ngọc Lục Bảo',
    tierLabel: 'ELO 1700–1999',
    minElo: 1700,
    maxElo: 1999,
    keywords: ['ngọc', 'lục bảo', 'emerald', 'xanh', 'chiến thuật', 'sắc lạnh', 'cao thủ', 'mạnh'],
    config: {
      presetId: 'elo-emerald',
      color: '#34D399',
      width: 3,
      style: 'solid',
      radius: 18,
      glowColor: 'rgba(52, 211, 153, 0.55)',
      glowSize: 16,
      frameImage: '',
      frameScale: 1.24,
      frameOffsetX: 0,
      frameOffsetY: 0
    }
  },
  {
    id: 'elo-amethyst',
    name: 'Thạch Anh Tím',
    tierLabel: 'ELO 2000–2199',
    minElo: 2000,
    maxElo: 2199,
    keywords: ['tím', 'amethyst', 'huyền thoại', 'bóng tối', 'bí ẩn', 'lạnh lùng', 'ma pháp', 'kuro'],
    config: {
      presetId: 'elo-amethyst',
      color: '#A78BFA',
      width: 3,
      style: 'double',
      radius: 18,
      glowColor: 'rgba(167, 139, 250, 0.65)',
      glowSize: 18,
      frameImage: '',
      frameScale: 1.24,
      frameOffsetX: 0,
      frameOffsetY: 0
    }
  },
  {
    id: 'elo-grandmaster',
    name: 'Đại Kiện Tướng Kim Cương',
    tierLabel: 'ELO 2200+',
    minElo: 2200,
    maxElo: 9999,
    keywords: ['kim cương', 'diamond', 'đại kiện tướng', 'grandmaster', 'vô địch', 'tối thượng', 'thiên tài'],
    config: {
      presetId: 'elo-grandmaster',
      color: '#7DD3FC',
      width: 4,
      style: 'double',
      radius: 20,
      glowColor: 'rgba(125, 211, 252, 0.72)',
      glowSize: 20,
      frameImage: '',
      frameScale: 1.26,
      frameOffsetX: 0,
      frameOffsetY: 0
    }
  }
];

export function getBorderPresetForElo(elo: number): BorderPresetDef {
  return (
    ELO_BORDER_PRESETS.find((p) => elo >= p.minElo && elo <= p.maxElo) ??
    ELO_BORDER_PRESETS[1]
  );
}

export function suggestBorderPresetFromTxt(
  elo: number,
  borderStyle?: string,
  role?: string,
  personality?: string
): BorderPresetDef {
  const combined = `${borderStyle || ''} ${role || ''} ${personality || ''}`.toLowerCase();
  if (combined.trim()) {
    // Exact preset ID check first
    const byId = ELO_BORDER_PRESETS.find((p) => combined.includes(p.id));
    if (byId) return byId;

    // Keyword scoring
    let bestPreset: BorderPresetDef | null = null;
    let bestScore = 0;
    for (const preset of ELO_BORDER_PRESETS) {
      let score = 0;
      for (const kw of preset.keywords) {
        if (combined.includes(kw)) score += borderStyle?.toLowerCase().includes(kw) ? 3 : 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestPreset = preset;
      }
    }
    if (bestPreset) return bestPreset;
  }
  return getBorderPresetForElo(elo);
}

export function clampBorderConfig(raw: Partial<AvatarBorderConfig>): AvatarBorderConfig {
  const validStyle = raw.style === 'dashed' || raw.style === 'double' ? raw.style : 'solid';
  return {
    presetId: raw.presetId || DEFAULT_BORDER_CONFIG.presetId,
    color: raw.color || DEFAULT_BORDER_CONFIG.color,
    width: Math.max(0, Math.min(8, Number.isFinite(raw.width) ? Number(raw.width) : 2)),
    style: validStyle,
    radius: Math.max(0, Math.min(999, Number.isFinite(raw.radius) ? Number(raw.radius) : 16)),
    glowColor: raw.glowColor || DEFAULT_BORDER_CONFIG.glowColor,
    glowSize: Math.max(0, Math.min(36, Number.isFinite(raw.glowSize) ? Number(raw.glowSize) : 10)),
    frameImage: typeof raw.frameImage === 'string' ? raw.frameImage : '',
    frameScale: Math.max(0.8, Math.min(1.8, Number.isFinite(raw.frameScale) ? Number(raw.frameScale) : 1.24)),
    frameOffsetX: Math.max(-40, Math.min(40, Number.isFinite(raw.frameOffsetX) ? Number(raw.frameOffsetX) : 0)),
    frameOffsetY: Math.max(-40, Math.min(40, Number.isFinite(raw.frameOffsetY) ? Number(raw.frameOffsetY) : 0))
  };
}
