import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileJson,
  FileText,
  Image as ImageIcon,
  Maximize2,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import type {
  AvatarBorderConfig,
  DialogueCategory,
  PiecePresetId,
  WaifuCharacter,
  WaifuProgress,
  WaifuSkinConfig
} from '../types/chess';
import {
  BOARD_SKIN_PRESETS,
  PAGE_BG_PRESETS,
  PIECE_SKIN_PRESETS
} from '../data/defaultWaifus';
import {
  buildSingleWaifuJson,
  duplicateWaifuSkin,
  getWaifuSkins,
  parseSingleWaifuJson
} from '../utils/waifuSkins';
import {
  clampElo,
  formatWaifuTxt,
  validateWaifuTxtDetailed
} from '../utils/waifuParser';
import { getRelationshipStatus } from '../utils/waifuSystems';
import { loadImageFilePreservingGif, putMediaData } from '../utils/mediaStore';
import { downloadTextFile } from '../utils/storage';
import { WaifuAvatar } from './WaifuAvatar';

type DetailTab = 'overview' | 'skins' | 'txt' | 'cg';

interface CharacterDetailViewProps {
  waifu: WaifuCharacter;
  progress: WaifuProgress;
  mediaMap: Record<string, string>;
  borderConfig?: AvatarBorderConfig;
  onBack: () => void;
  onSaveWaifu: (next: WaifuCharacter) => void;
  onPlayNow: (waifuId: string) => void;
  onResetAffection: (waifuId: string) => void;
  onApplySkinTheme: (waifu: WaifuCharacter, skin: WaifuSkinConfig) => void;
  onMediaPut: (ref: string, dataUrl: string) => void;
}

const ACCEPTED_MEDIA =
  '.png,.jpg,.jpeg,.webp,.svg,.gif,image/png,image/jpeg,image/webp,image/svg+xml,image/gif';

const DIALOGUE_CAT_LABELS: Array<{ key: DialogueCategory; label: string }> = [
  { key: 'START', label: 'Khai cuộc' },
  { key: 'PLAYER_GOOD_MOVE', label: 'Khi bạn đi hay' },
  { key: 'PLAYER_BLUNDER', label: 'Khi bạn mắc lỗi' },
  { key: 'CHECK', label: 'Chiếu tướng' },
  { key: 'CAPTURE', label: 'Ăn quân' },
  { key: 'WIN', label: 'Bot thắng' },
  { key: 'LOSE', label: 'Bot thua' },
  { key: 'DRAW', label: 'Hòa cờ' }
];

function resolveMedia(ref: string | undefined, mediaMap: Record<string, string>): string {
  if (!ref) return '';
  if (ref.startsWith('idb:')) return mediaMap[ref] ?? '';
  return ref;
}

export function CharacterDetailView({
  waifu,
  progress,
  mediaMap,
  borderConfig,
  onBack,
  onSaveWaifu,
  onPlayNow,
  onResetAffection,
  onApplySkinTheme,
  onMediaPut
}: CharacterDetailViewProps) {
  const [draft, setDraft] = useState<WaifuCharacter>(() => ({
    ...waifu,
    skins: getWaifuSkins(waifu),
    activeSkinId: waifu.activeSkinId || getWaifuSkins(waifu)[0]?.id || 'default'
  }));
  const [tab, setTab] = useState<DetailTab>('overview');
  const [selectedSkinId, setSelectedSkinId] = useState<string>(
    waifu.activeSkinId || getWaifuSkins(waifu)[0]?.id || 'default'
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [rawTxt, setRawTxt] = useState<string>(() => formatWaifuTxt(waifu));
  const [txtIssues, setTxtIssues] = useState<Array<{ line: number; severity: string; message: string }>>([]);
  const [newSkinName, setNewSkinName] = useState('');

  const leftArtworkRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const skinArtworkRef = useRef<HTMLInputElement>(null);
  const skinAvatarRef = useRef<HTMLInputElement>(null);
  const jsonImportRef = useRef<HTMLInputElement>(null);

  const skins = useMemo(() => getWaifuSkins(draft), [draft]);
  const activeSkin = useMemo(
    () => skins.find((s) => s.id === (draft.activeSkinId || 'default')) ?? skins[0],
    [skins, draft.activeSkinId]
  );
  const editingSkin = useMemo(
    () => skins.find((s) => s.id === selectedSkinId) ?? activeSkin,
    [skins, selectedSkinId, activeSkin]
  );

  // Separate 9:16 portrait artwork preview (uses editingSkin when on skins tab, else activeSkin)
  const previewSkin = tab === 'skins' ? editingSkin : activeSkin;
  const previewArtworkRef = previewSkin?.artworkImage || draft.artworkImage || '';
  const previewArtworkSrc = resolveMedia(previewArtworkRef, mediaMap);
  const previewPosX = previewSkin?.artworkPosX ?? draft.artworkPosX ?? 50;
  const previewPosY = previewSkin?.artworkPosY ?? draft.artworkPosY ?? 20;
  const previewScale = previewSkin?.artworkScale ?? draft.artworkScale ?? 1;

  const previewAvatarRef =
    (!previewSkin?.isDefault && previewSkin?.avatarImage) || draft.avatar || '';
  const previewAvatarSrc = resolveMedia(previewAvatarRef, mediaMap);

  const rel = getRelationshipStatus(draft, progress.affection);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  const updateEditingSkin = (patch: Partial<WaifuSkinConfig>) => {
    setDraft((prev) => {
      const list = getWaifuSkins(prev);
      const nextSkins = list.map((s) =>
        s.id === editingSkin.id ? { ...s, ...patch } : s
      );
      const isUpdatingDefault = editingSkin.isDefault || editingSkin.id === 'default';
      return {
        ...prev,
        skins: nextSkins,
        ...(isUpdatingDefault && patch.artworkImage !== undefined
          ? { artworkImage: patch.artworkImage }
          : {}),
        ...(isUpdatingDefault && patch.artworkPosX !== undefined
          ? { artworkPosX: patch.artworkPosX }
          : {}),
        ...(isUpdatingDefault && patch.artworkPosY !== undefined
          ? { artworkPosY: patch.artworkPosY }
          : {}),
        ...(isUpdatingDefault && patch.artworkScale !== undefined
          ? { artworkScale: patch.artworkScale }
          : {})
      };
    });
  };

  const uploadMediaToIdb = async (file: File, keyPrefix: string): Promise<string> => {
    const loaded = await loadImageFilePreservingGif(file, {
      maxDim: 1400,
      preserveOriginal: true
    });
    const ref = await putMediaData(`${keyPrefix}:${draft.id}:${Date.now()}`, loaded.dataUrl);
    onMediaPut(ref, loaded.dataUrl);
    return ref;
  };

  const handleUploadLeftArtwork = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const ref = await uploadMediaToIdb(f, `artwork:${previewSkin.id}`);
      if (tab === 'skins' || !previewSkin.isDefault) {
        updateEditingSkin({ artworkImage: ref, missingMediaRefs: undefined });
      } else {
        setDraft((prev) => ({
          ...prev,
          artworkImage: ref,
          skins: getWaifuSkins(prev).map((s) =>
            s.id === 'default' || s.isDefault ? { ...s, artworkImage: ref } : s
          )
        }));
      }
      showNotice('Đã tải ảnh Artwork 9:16 (giữ nguyên GIF động).');
    } catch {
      showNotice('Không thể đọc file Artwork.');
    }
  };

  const handleUploadAvatar = async (
    e: React.ChangeEvent<HTMLInputElement>,
    forSkin: boolean
  ) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const ref = await uploadMediaToIdb(f, forSkin ? `skin_avatar:${editingSkin.id}` : 'avatar');
      if (forSkin) {
        updateEditingSkin({ avatarImage: ref });
        showNotice(`Đã gắn Avatar 1:1 riêng cho skin “${editingSkin.name}”.`);
      } else {
        setDraft((prev) => ({ ...prev, avatar: ref }));
        showNotice('Đã cập nhật Avatar 1:1 mặc định.');
      }
    } catch {
      showNotice('Không thể đọc file Avatar.');
    }
  };

  const handleUploadCg = async (
    e: React.ChangeEvent<HTMLInputElement>,
    outcome: 'WIN' | 'LOSE' | 'DRAW',
    forSkin: boolean
  ) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const ref = await uploadMediaToIdb(f, forSkin ? `skin_cg:${editingSkin.id}:${outcome}` : `cg:${outcome}`);
      if (forSkin) {
        updateEditingSkin({
          cgImages: { ...(editingSkin.cgImages ?? {}), [outcome]: ref }
        });
      } else {
        setDraft((prev) => ({
          ...prev,
          cgImages: { ...(prev.cgImages ?? {}), [outcome]: ref }
        }));
      }
      showNotice(`Đã tải CG ${outcome}.`);
    } catch {
      showNotice('Không thể đọc file CG.');
    }
  };

  const handleAddSkin = () => {
    const cleanName = newSkinName.trim() || `Ngoại trang ${skins.length}`;
    const created: WaifuSkinConfig = {
      id: `skin-${Date.now()}`,
      name: cleanName,
      isDefault: false,
      accentColor: draft.accentColor || '#c8a96e',
      frameBorderColor: 'rgba(200, 169, 110, 0.35)',
      artworkPosX: 50,
      artworkPosY: 20,
      artworkScale: 1,
      unlockLevel: 1,
      dialogueToneLabel: ''
    };
    setDraft((prev) => ({
      ...prev,
      skins: [...getWaifuSkins(prev), created]
    }));
    setSelectedSkinId(created.id);
    setNewSkinName('');
    showNotice(`Đã tạo skin “${cleanName}”.`);
  };

  const handleDuplicateSkin = (sk: WaifuSkinConfig) => {
    const copy = duplicateWaifuSkin(sk, skins.map((s) => s.name));
    setDraft((prev) => ({
      ...prev,
      skins: [...getWaifuSkins(prev), copy]
    }));
    setSelectedSkinId(copy.id);
    showNotice(`Đã nhân bản thành “${copy.name}”.`);
  };

  const handleDeleteSkin = (sk: WaifuSkinConfig) => {
    if (sk.isDefault || sk.id === 'default') return;
    setDraft((prev) => {
      const nextSkins = getWaifuSkins(prev).filter((s) => s.id !== sk.id);
      const nextActive = prev.activeSkinId === sk.id ? 'default' : prev.activeSkinId;
      return { ...prev, skins: nextSkins, activeSkinId: nextActive };
    });
    setSelectedSkinId('default');
    showNotice(`Đã xóa skin “${sk.name}”.`);
  };

  const handleActivateSkinArtworkOnly = (sk: WaifuSkinConfig) => {
    const updated: WaifuCharacter = {
      ...draft,
      activeSkinId: sk.id
    };
    setDraft(updated);
    onSaveWaifu(updated);
    showNotice(`Đã áp dụng Artwork/Ngoại trang “${sk.name}” (giữ nguyên nền & bàn cờ hiện tại).`);
  };

  const handleActivateSkinWithTheme = (sk: WaifuSkinConfig) => {
    const updated: WaifuCharacter = {
      ...draft,
      activeSkinId: sk.id,
      accentColor: sk.accentColor || draft.accentColor
    };
    setDraft(updated);
    onSaveWaifu(updated);
    onApplySkinTheme(updated, sk);
    showNotice(`Đã áp dụng cả chủ đề skin “${sk.name}”.`);
  };

  const handleSave = () => {
    const normalized: WaifuCharacter = {
      ...draft,
      name: draft.name.trim() || waifu.name,
      role: draft.role.trim() || waifu.role,
      elo: clampElo(draft.elo)
    };
    setDraft(normalized);
    onSaveWaifu(normalized);
    setRawTxt(formatWaifuTxt(normalized));
    showNotice('Đã lưu thay đổi nhân vật.');
  };

  const handleExportTxt = () => {
    const content = formatWaifuTxt(draft);
    const slug = draft.name.toLowerCase().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'waifu';
    downloadTextFile(`${slug}.txt`, content, 'text/plain;charset=utf-8');
    showNotice('Đã xuất file .txt (bao gồm skin & menu nếu có).');
  };

  const handleExportJson = () => {
    const json = buildSingleWaifuJson(draft, mediaMap);
    const slug = draft.name.toLowerCase().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'waifu';
    downloadTextFile(`${slug}_character.json`, json, 'application/json;charset=utf-8');
    showNotice('Đã xuất gói JSON nhân vật kèm ảnh IndexedDB.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const text = await f.text();
    const res = parseSingleWaifuJson(text);
    if (!res.ok || !res.character) {
      showNotice(res.error || 'Không thể nhập JSON.');
      return;
    }
    if (res.media) {
      for (const [ref, dataUrl] of Object.entries(res.media)) {
        const cleanKey = ref.startsWith('idb:') ? ref.slice(4) : ref;
        const storedRef = await putMediaData(cleanKey, dataUrl);
        onMediaPut(storedRef, dataUrl);
      }
    }
    const merged: WaifuCharacter = {
      ...res.character,
      id: draft.id,
      isDefault: draft.isDefault
    };
    setDraft(merged);
    onSaveWaifu(merged);
    setRawTxt(formatWaifuTxt(merged));
    showNotice('Đã nhập dữ liệu JSON vào nhân vật hiện tại.');
  };

  const handleApplyRawTxt = () => {
    const res = validateWaifuTxtDetailed(rawTxt);
    setTxtIssues(res.issues.map((it) => ({ line: it.line, severity: it.severity, message: it.message })));
    if (!res.valid) {
      showNotice('File .txt có lỗi cú pháp — xem danh sách bên dưới.');
      return;
    }
    const merged: WaifuCharacter = {
      ...draft,
      name: res.draft.name || draft.name,
      elo: clampElo(res.draft.elo),
      role: res.draft.role || draft.role,
      personality: res.draft.personality || draft.personality,
      description: res.draft.description || draft.description,
      dialogues: res.draft.dialogues,
      eventChance: res.draft.eventChance ?? draft.eventChance,
      eventCooldown: res.draft.eventCooldown ?? draft.eventCooldown,
      relationshipLevels: res.draft.relationshipLevels ?? draft.relationshipLevels,
      midGameEvents: res.draft.midGameEvents ?? draft.midGameEvents,
      endEvents: res.draft.endEvents ?? draft.endEvents,
      chatDialogues: res.draft.chatDialogues ?? draft.chatDialogues,
      bluffLines: res.draft.bluffLines ?? draft.bluffLines,
      fracturedLines: res.draft.fracturedLines ?? draft.fracturedLines,
      rematchLines: res.draft.rematchLines ?? draft.rematchLines,
      speechMenu: res.draft.speechMenu ?? draft.speechMenu,
      actionMenu: res.draft.actionMenu ?? draft.actionMenu,
      skins: res.draft.skins?.length
        ? [...getWaifuSkins(draft).filter((s) => s.isDefault), ...res.draft.skins]
        : draft.skins
    };
    setDraft(merged);
    onSaveWaifu(merged);
    showNotice(`Đã áp dụng .txt (${res.issues.length} cảnh báo/ghi chú).`);
  };

  return (
    <div
      data-testid="character-detail-view"
      className="relative z-[2] min-h-screen flex flex-col bg-transparent text-[#ede8de]"
    >
      {/* Top Bar */}
      <header className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 py-3.5 border-b border-[#ebe4d6]/14 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            data-testid="btn-back-characters"
            className="ed-btn py-1.5 px-2.5 text-xs shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại danh sách</span>
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-semibold text-[#ede8de] truncate leading-tight">
              {draft.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] font-mono tabular-nums text-[#9a958b]">
              <span className="text-[#c8a96e]">ELO {draft.elo}</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans">Mốc {rel.current.level}: {rel.current.name} ({progress.affection})</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans text-[#ede8de]/80">Skin: {activeSkin.name}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              handleSave();
              onPlayNow(draft.id);
            }}
            className="ed-btn-primary py-1.5 px-3 text-xs"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Đấu ngay</span>
          </button>
          {confirmReset ? (
            <button
              type="button"
              onClick={() => {
                onResetAffection(draft.id);
                setConfirmReset(false);
                showNotice('Đã reset điểm tình cảm & trạng thái rạn nứt.');
              }}
              className="ed-btn-danger py-1.5 px-2.5 text-xs"
            >
              Xác nhận reset
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="ed-btn py-1.5 px-2.5 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset tình cảm</span>
            </button>
          )}
          <button type="button" onClick={handleExportTxt} className="ed-btn py-1.5 px-2.5 text-xs">
            <Download className="w-3.5 h-3.5" />
            <span>Xuất .txt</span>
          </button>
          <button type="button" onClick={handleExportJson} className="ed-btn py-1.5 px-2.5 text-xs">
            <FileJson className="w-3.5 h-3.5" />
            <span>Xuất JSON</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            data-testid="btn-save-character-detail"
            className="ed-btn-primary py-1.5 px-3 text-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Lưu</span>
          </button>
        </div>
      </header>

      {notice && (
        <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 pt-3">
          <div className="ed-toast w-full max-w-none" role="status">
            <span>{notice}</span>
          </div>
        </div>
      )}

      {/* Main 2-Column Editorial Layout */}
      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start bg-transparent">
        {/* Left Column: 9:16 Portrait Artwork (strictly separate from 1:1 avatar) */}
        <section className="lg:col-span-4 ed-surface p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold text-[#ede8de]">
                Artwork 9:16 ({previewSkin.name})
              </h2>
              <p className="text-[10.5px] text-[#9a958b]">
                Tách biệt hoàn toàn khỏi Avatar 1:1 trên danh sách & bàn cờ
              </p>
            </div>
            {previewArtworkSrc && (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Phóng to artwork"
                className="ed-btn p-1.5"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            data-testid="character-artwork-frame"
            className="relative w-full max-w-[340px] mx-auto aspect-[9/16] rounded-[6px] overflow-hidden bg-[#111317] border flex items-center justify-center"
            style={{
              borderColor: previewSkin.frameBorderColor || 'rgba(235, 228, 214, 0.16)'
            }}
          >
            {previewArtworkSrc ? (
              <img
                src={previewArtworkSrc}
                alt={`Artwork ${draft.name} - ${previewSkin.name}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{
                  objectPosition: `${previewPosX}% ${previewPosY}%`,
                  transform: `scale(${previewScale})`,
                  transformOrigin: `${previewPosX}% ${previewPosY}%`
                }}
              />
            ) : (
              <div className="text-center px-6 space-y-2 text-[#9a958b]">
                <ImageIcon className="w-8 h-8 mx-auto opacity-50" />
                <p className="text-xs leading-relaxed">
                  Chưa gắn ảnh Artwork 9:16 cho skin này. Tải ảnh dọc hoặc GIF động bên dưới.
                </p>
              </div>
            )}
          </div>

          {/* Upload / Replace / Remove */}
          <div className="flex flex-wrap items-center gap-1.5 justify-center">
            <input
              ref={leftArtworkRef}
              type="file"
              accept={ACCEPTED_MEDIA}
              className="hidden"
              onChange={handleUploadLeftArtwork}
            />
            <button
              type="button"
              onClick={() => leftArtworkRef.current?.click()}
              className="ed-btn py-1.5 px-3 text-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{previewArtworkSrc ? 'Đổi Artwork' : 'Tải Artwork 9:16'}</span>
            </button>
            {previewArtworkRef && (
              <button
                type="button"
                onClick={() => {
                  if (tab === 'skins' || !previewSkin.isDefault) {
                    updateEditingSkin({ artworkImage: '' });
                  } else {
                    setDraft((prev) => ({
                      ...prev,
                      artworkImage: '',
                      skins: getWaifuSkins(prev).map((s) =>
                        s.id === 'default' || s.isDefault ? { ...s, artworkImage: '' } : s
                      )
                    }));
                  }
                }}
                className="ed-btn-danger py-1.5 px-2.5 text-xs"
              >
                Gỡ ảnh
              </button>
            )}
          </div>

          {/* Crop / Position sliders */}
          <div className="space-y-2 pt-2 border-t border-[#ebe4d6]/12 text-[10.5px] text-[#9a958b]">
            <label className="flex items-center justify-between gap-3">
              <span className="shrink-0 w-16">Vị trí X</span>
              <input
                type="range"
                min={0}
                max={100}
                value={previewPosX}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (tab === 'skins' || !previewSkin.isDefault) {
                    updateEditingSkin({ artworkPosX: val });
                  } else {
                    setDraft((prev) => ({ ...prev, artworkPosX: val }));
                  }
                }}
                className="flex-1 accent-[#c8a96e]"
              />
              <span className="font-mono tabular-nums w-8 text-right">{previewPosX}%</span>
            </label>
            <label className="flex items-center justify-between gap-3">
              <span className="shrink-0 w-16">Vị trí Y</span>
              <input
                type="range"
                min={0}
                max={100}
                value={previewPosY}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (tab === 'skins' || !previewSkin.isDefault) {
                    updateEditingSkin({ artworkPosY: val });
                  } else {
                    setDraft((prev) => ({ ...prev, artworkPosY: val }));
                  }
                }}
                className="flex-1 accent-[#c8a96e]"
              />
              <span className="font-mono tabular-nums w-8 text-right">{previewPosY}%</span>
            </label>
            <label className="flex items-center justify-between gap-3">
              <span className="shrink-0 w-16">Thu phóng</span>
              <input
                type="range"
                min={100}
                max={180}
                value={Math.round(previewScale * 100)}
                onChange={(e) => {
                  const val = Number(e.target.value) / 100;
                  if (tab === 'skins' || !previewSkin.isDefault) {
                    updateEditingSkin({ artworkScale: val });
                  } else {
                    setDraft((prev) => ({ ...prev, artworkScale: val }));
                  }
                }}
                className="flex-1 accent-[#c8a96e]"
              />
              <span className="font-mono tabular-nums w-8 text-right">{previewScale.toFixed(1)}×</span>
            </label>
          </div>
        </section>

        {/* Right Column: 4 Underline Tabs */}
        <section className="lg:col-span-8 ed-surface p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-1 overflow-x-auto custom-scroll ed-tablist" role="tablist">
            {([
              { id: 'overview', label: 'Tổng quan & Chỉ số' },
              { id: 'skins', label: `Skin / Ngoại trang (${skins.length})` },
              { id: 'txt', label: 'Thoại & .txt' },
              { id: 'cg', label: 'CG & Sự kiện' }
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                data-testid={`detail-tab-${t.id}`}
                onClick={() => setTab(t.id)}
                className="ed-tab text-[12px] sm:text-[12.5px] pb-2.5"
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4 pb-3 border-b border-[#ebe4d6]/12">
                <WaifuAvatar
                  src={previewAvatarSrc}
                  name={draft.name}
                  emotion="neutral"
                  accentColor={draft.accentColor || '#c8a96e'}
                  borderConfig={borderConfig}
                  sizeClass="w-16 h-16"
                  shape="square"
                />
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-[#ede8de]">
                    Avatar 1:1 (Danh sách, Topbar, Chat)
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept={ACCEPTED_MEDIA}
                      className="hidden"
                      onChange={(e) => handleUploadAvatar(e, false)}
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      className="ed-btn py-1 px-2.5 text-[11px]"
                    >
                      <Upload className="w-3 h-3" />
                      Đổi Avatar 1:1
                    </button>
                    {draft.avatar && (
                      <button
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, avatar: '' }))}
                        className="ed-btn-danger py-1 px-2 text-[11px]"
                      >
                        Gỡ
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="sm:col-span-2 flex flex-col gap-1 text-[11px] text-[#9a958b]">
                  Tên nhân vật
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                    className="ed-input py-2"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                  ELO gốc (400–3000)
                  <input
                    type="number"
                    min={400}
                    max={3000}
                    value={draft.elo}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        elo: clampElo(Number.parseInt(e.target.value || '1000', 10))
                      }))
                    }
                    className="ed-input py-2 font-mono tabular-nums"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                  Vai vế / Danh hiệu
                  <input
                    type="text"
                    value={draft.role}
                    onChange={(e) => setDraft((prev) => ({ ...prev, role: e.target.value }))}
                    className="ed-input py-2"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                  Tính cách
                  <input
                    type="text"
                    value={draft.personality}
                    onChange={(e) => setDraft((prev) => ({ ...prev, personality: e.target.value }))}
                    className="ed-input py-2"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                Mô tả nhân vật
                <textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
                  className="ed-input py-2 resize-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                  Tỉ lệ sự kiện giữa ván (%)
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={Math.round((draft.eventChance ?? 0.16) * 100)}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        eventChance: Math.max(0, Math.min(1, (Number(e.target.value) || 0) / 100))
                      }))
                    }
                    className="ed-input py-2 font-mono tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                  Hồi chiêu sự kiện (lượt)
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={draft.eventCooldown ?? 3}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        eventCooldown: Math.max(1, Math.min(12, Number(e.target.value) || 3))
                      }))
                    }
                    className="ed-input py-2 font-mono tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                  Màu nhấn mặc định
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(draft.accentColor || '') ? draft.accentColor : '#c8a96e'}
                      onChange={(e) => setDraft((prev) => ({ ...prev, accentColor: e.target.value }))}
                      className="w-9 h-9 rounded-[4px] border border-[#ebe4d6]/14 bg-transparent cursor-pointer"
                    />
                    <input
                      type="text"
                      value={draft.accentColor || '#c8a96e'}
                      onChange={(e) => setDraft((prev) => ({ ...prev, accentColor: e.target.value }))}
                      className="ed-input py-2 flex-1 font-mono"
                    />
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: SKINS / NGOẠI TRANG */}
          {tab === 'skins' && (
            <div className="space-y-4">
              {/* Create + JSON import */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ebe4d6]/12">
                <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
                  <input
                    type="text"
                    value={newSkinName}
                    onChange={(e) => setNewSkinName(e.target.value)}
                    placeholder="Tên ngoại trang mới (vd: Dạ hội mùa đông)..."
                    className="ed-input py-1.5 flex-1"
                  />
                  <button
                    type="button"
                    data-testid="btn-add-skin"
                    onClick={handleAddSkin}
                    className="ed-btn-primary py-1.5 px-3 text-xs shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm skin</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    ref={jsonImportRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={handleImportJson}
                  />
                  <button
                    type="button"
                    onClick={() => jsonImportRef.current?.click()}
                    className="ed-btn py-1.5 px-2.5 text-[11px]"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Nhập JSON
                  </button>
                </div>
              </div>

              {/* Skin list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {skins.map((sk) => {
                  const isSelected = sk.id === editingSkin.id;
                  const isActive = sk.id === activeSkin.id;
                  return (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => setSelectedSkinId(sk.id)}
                      className={`p-2.5 text-left transition-colors cursor-pointer space-y-1 ${
                        isSelected ? 'ed-card-active' : 'ed-card hover:border-[#ebe4d6]/28'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 text-xs font-semibold text-[#ede8de]">
                        <span className="truncate">{sk.name}</span>
                        {isActive && <Check className="w-3.5 h-3.5 text-[#c8a96e] shrink-0" />}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#9a958b]">
                        <span
                          className="w-2.5 h-2.5 rounded-[2px] border border-[#ebe4d6]/25"
                          style={{ backgroundColor: sk.accentColor || '#c8a96e' }}
                        />
                        <span>Mốc {sk.unlockLevel ?? 1}</span>
                        {isActive && <span className="text-[#c8a96e]">· Đang dùng</span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Editing selected skin */}
              <div className="ed-card p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#ebe4d6]/12">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-[#c8a96e]" />
                    <span className="text-xs font-semibold text-[#ede8de]">
                      Cấu hình: {editingSkin.name}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDuplicateSkin(editingSkin)}
                      className="ed-btn py-1 px-2 text-[10.5px]"
                    >
                      <Copy className="w-3 h-3" />
                      Nhân bản
                    </button>
                    {!editingSkin.isDefault && editingSkin.id !== 'default' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSkin(editingSkin)}
                        className="ed-btn-danger py-1 px-2 text-[10.5px]"
                      >
                        <Trash2 className="w-3 h-3" />
                        Xóa
                      </button>
                    )}
                  </div>
                </div>

                {editingSkin.missingMediaRefs && editingSkin.missingMediaRefs.length > 0 && (
                  <div className="rounded-[4px] border border-[#c8a96e]/40 bg-[#111317] px-3 py-2 text-[11px] text-[#e5cfa0]">
                    Skin nhập từ .txt còn tham chiếu ảnh cục bộ chưa gắn: {editingSkin.missingMediaRefs.join(', ')}. Hãy tải file thủ công bên dưới.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <label className="sm:col-span-2 flex flex-col gap-1 text-[11px] text-[#9a958b]">
                    Tên ngoại trang
                    <input
                      type="text"
                      value={editingSkin.name}
                      onChange={(e) => updateEditingSkin({ name: e.target.value })}
                      className="ed-input py-1.5"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                    Yêu cầu Mốc (1–5)
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={editingSkin.unlockLevel ?? 1}
                      onChange={(e) =>
                        updateEditingSkin({
                          unlockLevel: Math.max(1, Math.min(5, Number(e.target.value) || 1))
                        })
                      }
                      className="ed-input py-1.5 font-mono tabular-nums"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                    Màu nhấn skin
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(editingSkin.accentColor || '') ? editingSkin.accentColor : '#c8a96e'}
                        onChange={(e) => updateEditingSkin({ accentColor: e.target.value })}
                        className="w-8 h-8 rounded-[4px] border border-[#ebe4d6]/14 bg-transparent cursor-pointer"
                      />
                      <input
                        type="text"
                        value={editingSkin.accentColor || ''}
                        placeholder="#c8a96e"
                        onChange={(e) => updateEditingSkin({ accentColor: e.target.value })}
                        className="ed-input py-1.5 flex-1 font-mono"
                      />
                    </div>
                  </label>
                  <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                    Màu viền khung
                    <input
                      type="text"
                      value={editingSkin.frameBorderColor || ''}
                      placeholder="rgba(200,169,110,0.4)"
                      onChange={(e) => updateEditingSkin({ frameBorderColor: e.target.value })}
                      className="ed-input py-1.5 font-mono"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                    Sắc thái thoại (tùy chọn)
                    <input
                      type="text"
                      value={editingSkin.dialogueToneLabel || ''}
                      placeholder="VD: Quý phái, Dịu dàng"
                      onChange={(e) => updateEditingSkin({ dialogueToneLabel: e.target.value })}
                      className="ed-input py-1.5"
                    />
                  </label>
                </div>

                {/* Theme presets for this skin */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                    Nền trang gợi ý
                    <select
                      value={editingSkin.recommendedPageBgPreset || ''}
                      onChange={(e) => updateEditingSkin({ recommendedPageBgPreset: e.target.value || undefined })}
                      className="ed-input py-1.5 bg-[#111317]"
                    >
                      <option value="">Giữ mặc định</option>
                      {PAGE_BG_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                    Bàn cờ gợi ý
                    <select
                      value={editingSkin.recommendedBoardPreset || ''}
                      onChange={(e) => updateEditingSkin({ recommendedBoardPreset: e.target.value || undefined })}
                      className="ed-input py-1.5 bg-[#111317]"
                    >
                      <option value="">Giữ mặc định</option>
                      {BOARD_SKIN_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                    Bộ quân cờ gợi ý
                    <select
                      value={editingSkin.recommendedPiecePreset || ''}
                      onChange={(e) =>
                        updateEditingSkin({
                          recommendedPiecePreset: (e.target.value || undefined) as PiecePresetId | undefined
                        })
                      }
                      className="ed-input py-1.5 bg-[#111317]"
                    >
                      <option value="">Giữ mặc định</option>
                      {PIECE_SKIN_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Skin media uploads */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    ref={skinArtworkRef}
                    type="file"
                    accept={ACCEPTED_MEDIA}
                    className="hidden"
                    onChange={handleUploadLeftArtwork}
                  />
                  <input
                    ref={skinAvatarRef}
                    type="file"
                    accept={ACCEPTED_MEDIA}
                    className="hidden"
                    onChange={(e) => handleUploadAvatar(e, true)}
                  />
                  <button
                    type="button"
                    onClick={() => skinArtworkRef.current?.click()}
                    className="ed-btn py-1.5 px-2.5 text-[11px]"
                  >
                    <Upload className="w-3 h-3" />
                    Artwork 9:16 của skin
                  </button>
                  <button
                    type="button"
                    onClick={() => skinAvatarRef.current?.click()}
                    className="ed-btn py-1.5 px-2.5 text-[11px]"
                  >
                    <Upload className="w-3 h-3" />
                    Avatar 1:1 riêng (tùy chọn)
                  </button>
                </div>

                {/* Explicit two apply choices */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#ebe4d6]/12">
                  <button
                    type="button"
                    onClick={() => handleActivateSkinArtworkOnly(editingSkin)}
                    className="ed-btn py-1.5 px-3 text-xs"
                  >
                    Chỉ đổi Artwork
                  </button>
                  <button
                    type="button"
                    onClick={() => handleActivateSkinWithTheme(editingSkin)}
                    className="ed-btn-primary py-1.5 px-3 text-xs"
                  >
                    Áp dụng cả chủ đề skin
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DIALOGUE & .TXT */}
          {tab === 'txt' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9a958b]">
                <span>
                  Hỗ trợ thẻ <span className="font-mono text-[#ede8de]">[SPEECH_MENU]</span>,{' '}
                  <span className="font-mono text-[#ede8de]">[ACTION_MENU]</span>,{' '}
                  <span className="font-mono text-[#ede8de]">[SKIN: Tên]</span>
                </span>
                <span className="font-mono tabular-nums">
                  {draft.speechMenu?.length ? `${draft.speechMenu.length} câu riêng` : 'Menu lời nói mặc định'} ·{' '}
                  {draft.actionMenu?.length ? `${draft.actionMenu.length} hành động riêng` : 'Menu hành động mặc định'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px] font-mono tabular-nums text-[#9a958b]">
                {DIALOGUE_CAT_LABELS.map((c) => (
                  <div key={c.key} className="ed-card px-2.5 py-1.5 flex items-center justify-between">
                    <span className="font-sans truncate">{c.label}</span>
                    <span className="text-[#c8a96e]">{draft.dialogues[c.key]?.length ?? 0}</span>
                  </div>
                ))}
              </div>

              <textarea
                rows={14}
                value={rawTxt}
                onChange={(e) => setRawTxt(e.target.value)}
                spellCheck={false}
                className="ed-input w-full font-mono text-[11px] leading-relaxed p-3 resize-y"
              />

              {txtIssues.length > 0 && (
                <div className="max-h-[140px] overflow-y-auto custom-scroll rounded-[4px] border border-[#ebe4d6]/14 bg-[#111317] divide-y divide-[#ebe4d6]/10 text-[11px]">
                  {txtIssues.map((it, idx) => (
                    <div key={idx} className="px-3 py-1.5 flex items-start gap-2">
                      <span
                        className={`font-mono shrink-0 ${
                          it.severity === 'error' ? 'text-[#e0a29e]' : 'text-[#c8a96e]'
                        }`}
                      >
                        D{it.line}
                      </span>
                      <span className="text-[#ede8de]/90">{it.message}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRawTxt(formatWaifuTxt(draft))}
                  className="ed-btn py-1.5 px-3 text-xs"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Làm mới từ dữ liệu hiện tại
                </button>
                <button
                  type="button"
                  onClick={handleApplyRawTxt}
                  className="ed-btn-primary py-1.5 px-3 text-xs"
                >
                  Kiểm tra & Áp dụng .txt
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: CG & EVENTS */}
          {tab === 'cg' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[#ede8de]">
                  Ảnh CG cuối ván (Mặc định)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['WIN', 'LOSE', 'DRAW'] as const).map((outcome) => {
                    const src = resolveMedia(draft.cgImages?.[outcome], mediaMap);
                    const label = outcome === 'WIN' ? 'Bot Thắng' : outcome === 'LOSE' ? 'Bot Thua' : 'Hòa Cờ';
                    return (
                      <div key={outcome} className="ed-card p-2.5 space-y-2">
                        <div className="text-[11px] font-medium text-[#ede8de]">{label}</div>
                        <div className="aspect-video rounded-[4px] bg-[#111317] border border-[#ebe4d6]/12 overflow-hidden flex items-center justify-center">
                          {src ? (
                            <img src={src} alt={`CG ${label}`} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[10px] text-[#9a958b]">Chưa có CG</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <label className="ed-btn py-1 px-2 text-[10.5px] flex-1 justify-center cursor-pointer">
                            <Upload className="w-3 h-3" />
                            <span>Tải CG</span>
                            <input
                              type="file"
                              accept={ACCEPTED_MEDIA}
                              className="hidden"
                              onChange={(e) => handleUploadCg(e, outcome, false)}
                            />
                          </label>
                          {draft.cgImages?.[outcome] && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  cgImages: { ...(prev.cgImages ?? {}), [outcome]: '' }
                                }))
                              }
                              className="ed-btn-danger py-1 px-2 text-[10.5px]"
                            >
                              Gỡ
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#ebe4d6]/12">
                <h3 className="text-xs font-semibold text-[#ede8de]">
                  5 Mốc quan hệ ({progress.affection} điểm hiện tại)
                </h3>
                <div className="divide-y divide-[#ebe4d6]/10 border border-[#ebe4d6]/12 rounded-[6px] bg-[#111317]">
                  {rel.levels.map((lv) => {
                    const reached = progress.affection >= lv.threshold;
                    return (
                      <div key={lv.level} className="px-3 py-2 flex items-start justify-between gap-3 text-[11px]">
                        <div className="min-w-0">
                          <div className="font-semibold text-[#ede8de]">
                            Mốc {lv.level}: {lv.name}{' '}
                            <span className="font-mono text-[#c8a96e] font-normal">
                              ({lv.threshold}đ)
                            </span>
                          </div>
                          <p className="text-[#9a958b] leading-snug">{lv.description}</p>
                        </div>
                        <span className={`font-mono text-[10px] shrink-0 ${reached ? 'text-[#7ea88c]' : 'text-[#9a958b]'}`}>
                          {reached ? 'Đã mở' : 'Chưa mở'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#ebe4d6]/12">
                <h3 className="text-xs font-semibold text-[#ede8de]">
                  Sự kiện giữa ván ({draft.midGameEvents?.length ?? 0})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(draft.midGameEvents ?? []).map((ev) => (
                    <div key={ev.id} className="ed-card px-3 py-2 space-y-0.5 text-[11px]">
                      <div className="font-semibold text-[#ede8de] flex items-center justify-between gap-2">
                        <span className="truncate">{ev.title}</span>
                        <span className="font-mono text-[10px] text-[#c8a96e] shrink-0">
                          {ev.eloDelta >= 0 ? `+${ev.eloDelta}` : ev.eloDelta} ELO · {ev.durationTurns}L
                        </span>
                      </div>
                      <p className="text-[#9a958b] leading-snug">{ev.description || ev.dialogue}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Full-bleed Artwork Lightbox */}
      {lightboxOpen && previewArtworkSrc && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Đóng xem ảnh toàn màn hình"
            className="absolute top-4 right-4 ed-btn p-2"
          >
            <X className="w-4 h-4" />
          </button>
          <img
            src={previewArtworkSrc}
            alt={`Artwork ${draft.name}`}
            className="max-h-[92vh] max-w-[92vw] object-contain rounded-[6px]"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
