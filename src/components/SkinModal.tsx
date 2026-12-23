import { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Download,
  FolderUp,
  ImagePlus,
  Pencil,
  RotateCcw,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import type {
  BoardSkinConfig,
  CoordMode,
  PageBgConfig,
  PieceCode,
  PieceColor,
  PiecePresetId,
  PieceSymbol,
  SavedPiecePreset,
  SavedSkinPreset,
  SavedSquarePreset,
  SquareTexture
} from '../types/chess';
import {
  BOARD_SKIN_PRESETS,
  DEFAULT_PAGE_BG,
  DEFAULT_SKIN,
  PAGE_BG_PRESETS,
  PIECE_SKIN_PRESETS,
  SQUARE_ONLY_DEFAULTS
} from '../data/defaultWaifus';
import {
  estimateMediaStorageBytes,
  loadImageFilePreservingGif,
  putMediaData
} from '../utils/mediaStore';
import { buildFullBackupJson, downloadTextFile } from '../utils/storage';
import { buildSquareTextureImage } from '../utils/waifuSystems';
import { ChessPieceSvg, PIECE_LABELS_VI } from './ChessPieces';

interface SkinModalProps {
  skin: BoardSkinConfig;
  resolvedSkin: BoardSkinConfig;
  pageBg: PageBgConfig;
  resolvedPageBgImage: string;
  activeWaifuName: string;
  activeWaifuPageBgPreset?: string;
  savedPresets: SavedSkinPreset[];
  savedSquarePresets: SavedSquarePreset[];
  savedPiecePresets: SavedPiecePreset[];
  onChange: (next: BoardSkinConfig) => { ok: boolean; error?: string };
  onChangePageBg: (next: PageBgConfig) => { ok: boolean; error?: string };
  onPreviewWallpaper?: (objectUrl: string | null) => void;
  onSavePreset: (name: string, cfg: BoardSkinConfig) => void;
  onDeletePreset: (id: string) => void;
  onSaveSquarePreset: (name: string, cfg: Partial<BoardSkinConfig>) => void;
  onDeleteSquarePreset: (id: string) => void;
  onSavePiecePreset: (
    name: string,
    piecePreset: PiecePresetId,
    customPieces: Partial<Record<PieceCode, string>>
  ) => void;
  onRenamePiecePreset: (id: string, name: string) => void;
  onDeletePiecePreset: (id: string) => void;
  initialTab?: SkinTab;
  onImportBackup: (rawJson: string) => Promise<{ ok: boolean; message: string }>;
  onBackupExported?: () => void;
  onCleanupOrphans?: () => Promise<{ totalKeys: number; orphanCount: number; freedBytes: number }>;
  onClose: () => void;
}

const WHITE_PIECES: Array<{ code: PieceCode; type: PieceSymbol }> = [
  { code: 'wK', type: 'k' },
  { code: 'wQ', type: 'q' },
  { code: 'wR', type: 'r' },
  { code: 'wB', type: 'b' },
  { code: 'wN', type: 'n' },
  { code: 'wP', type: 'p' }
];

const BLACK_PIECES: Array<{ code: PieceCode; type: PieceSymbol }> = [
  { code: 'bK', type: 'k' },
  { code: 'bQ', type: 'q' },
  { code: 'bR', type: 'r' },
  { code: 'bB', type: 'b' },
  { code: 'bN', type: 'n' },
  { code: 'bP', type: 'p' }
];

const VALID_PIECE_CODES: PieceCode[] = [
  'wK', 'wQ', 'wR', 'wB', 'wN', 'wP',
  'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'
];

const ACCEPTED_MEDIA =
  '.png,.jpg,.jpeg,.webp,.svg,.gif,image/png,image/jpeg,image/webp,image/svg+xml,image/gif';

type SkinTab = 'page' | 'board' | 'frame' | 'squares' | 'pieces' | 'backup';

const TEXTURE_OPTIONS: Array<{ id: SquareTexture; label: string }> = [
  { id: 'flat', label: 'Phẳng' },
  { id: 'wood', label: 'Vân gỗ nhẹ' },
  { id: 'marble', label: 'Đá cẩm thạch' },
  { id: 'dots', label: 'Chấm bi mảnh' },
  { id: 'gloss', label: 'Bóng kính nhẹ' }
];

const COORD_MODE_OPTIONS: Array<{ id: CoordMode; label: string }> = [
  { id: 'inside', label: 'Góc trong ô' },
  { id: 'outside', label: 'Viền ngoài' },
  { id: 'hidden', label: 'Ẩn' }
];

function matchPieceCodeFromFilename(filename: string): PieceCode | null {
  const base = filename.replace(/\.[^.]+$/, '');
  const match = base.match(/(?:^|[^a-zA-Z])([wb])([kqrbnp])(?:$|[^a-zA-Z])/i);
  if (!match) return null;
  const candidate = `${match[1].toLowerCase()}${match[2].toUpperCase()}` as PieceCode;
  return VALID_PIECE_CODES.includes(candidate) ? candidate : null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function safeHex(val: string | undefined, fallback: string): string {
  return val && /^#[0-9a-fA-F]{6}$/.test(val) ? val : fallback;
}

export function SkinModal({
  skin,
  resolvedSkin,
  pageBg,
  resolvedPageBgImage,
  activeWaifuName,
  activeWaifuPageBgPreset,
  savedPresets,
  savedSquarePresets,
  savedPiecePresets,
  onChange,
  onChangePageBg,
  onPreviewWallpaper,
  onSavePreset,
  onDeletePreset,
  onSaveSquarePreset,
  onDeleteSquarePreset,
  onSavePiecePreset,
  onRenamePiecePreset,
  onDeletePiecePreset,
  initialTab,
  onImportBackup,
  onBackupExported,
  onCleanupOrphans,
  onClose
}: SkinModalProps) {
  const bgInputRef = useRef<HTMLInputElement>(null);
  const boardBorderInputRef = useRef<HTMLInputElement>(null);
  const frameBgInputRef = useRef<HTMLInputElement>(null);
  const lightSqImgRef = useRef<HTMLInputElement>(null);
  const darkSqImgRef = useRef<HTMLInputElement>(null);
  const pageWallpaperRef = useRef<HTMLInputElement>(null);
  const batchInputRef = useRef<HTMLInputElement>(null);
  const singlePieceRef = useRef<HTMLInputElement>(null);
  const importJsonRef = useRef<HTMLInputElement>(null);

  const [targetPiece, setTargetPiece] = useState<PieceCode | null>(null);
  const [tab, setTab] = useState<SkinTab>(initialTab ?? 'board');

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
    }
  }, [initialTab]);
  const [presetName, setPresetName] = useState('');
  const [sqPresetName, setSqPresetName] = useState('');
  const [piecePresetName, setPiecePresetName] = useState('');
  const [editingPiecePresetId, setEditingPiecePresetId] = useState<string | null>(null);
  const [editingPiecePresetName, setEditingPiecePresetName] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'warn' | 'error'; text: string } | null>(null);
  const [mediaSizeBytes, setMediaSizeBytes] = useState<number>(0);
  const [busyBackup, setBusyBackup] = useState(false);

  useEffect(() => {
    estimateMediaStorageBytes().then(setMediaSizeBytes);
  }, [skin, pageBg]);

  const commit = (
    next: BoardSkinConfig,
    okText?: string,
    warningText?: string
  ) => {
    const res = onChange(next);
    if (!res.ok) {
      setNotice({ type: 'error', text: res.error ?? 'Không thể lưu giao diện.' });
    } else if (warningText) {
      setNotice({ type: 'warn', text: warningText });
    } else if (okText) {
      setNotice({ type: 'ok', text: okText });
    }
  };

  const commitPageBg = (next: PageBgConfig, okText?: string, warningText?: string) => {
    const res = onChangePageBg(next);
    if (!res.ok) {
      setNotice({ type: 'error', text: res.error ?? 'Không thể lưu nền trang.' });
    } else if (warningText) {
      setNotice({ type: 'warn', text: warningText });
    } else if (okText) {
      setNotice({ type: 'ok', text: okText });
    }
  };

  const handleUploadImage = async (
    file: File,
    idbKey: string,
    field: 'boardImage' | 'boardBorderImage' | 'frameBgImage' | 'lightSquareImage' | 'darkSquareImage',
    label: string,
    maxDim = 1024
  ) => {
    try {
      const loaded = await loadImageFilePreservingGif(file, { maxDim, quality: 0.86 });
      const storedRef = await putMediaData(idbKey, loaded.dataUrl);
      commit(
        { ...skin, [field]: storedRef },
        `Đã áp dụng ${label}${loaded.isAnimatedOrVector ? ' (giữ nguyên GIF/SVG mượt)' : ''}.`,
        loaded.warning
      );
    } catch {
      setNotice({ type: 'error', text: `Không thể xử lý ${label}.` });
    }
  };

  const handleUploadPageWallpaper = async (file: File) => {
    let previewUrl: string | null = null;
    try {
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        previewUrl = URL.createObjectURL(file);
        onPreviewWallpaper?.(previewUrl);
      }
      const loaded = await loadImageFilePreservingGif(file, { maxDim: 1600, quality: 0.86 });
      const storedRef = await putMediaData('page:wallpaper', loaded.dataUrl);
      onPreviewWallpaper?.(null);
      commitPageBg(
        { ...pageBg, image: storedRef, presetId: 'custom', lockedManual: true },
        `Đã áp dụng ảnh nền trang${loaded.isAnimatedOrVector ? ' (giữ nguyên GIF động)' : ''} và lưu vào IndexedDB.`,
        loaded.warning
      );
    } catch (err) {
      console.error('[SkinModal] Upload page wallpaper failed:', err);
      onPreviewWallpaper?.(null);
      setNotice({
        type: 'error',
        text: `Không thể đọc hoặc lưu ảnh nền trang: ${err instanceof Error ? err.message : 'Lỗi không xác định'}.`
      });
    }
  };

  const handleSaveSquarePreset = () => {
    const name = sqPresetName.trim() || `Bộ ô cờ ${savedSquarePresets.length + 1}`;
    onSaveSquarePreset(name, {
      lightSquare: skin.lightSquare,
      darkSquare: skin.darkSquare,
      lastMoveLightColor: skin.lastMoveLightColor,
      lastMoveDarkColor: skin.lastMoveDarkColor,
      selectedSquareColor: skin.selectedSquareColor,
      checkSquareColor: skin.checkSquareColor,
      legalHintColor: skin.legalHintColor,
      coordColor: skin.coordColor,
      squareOpacity: skin.squareOpacity,
      squareRadius: skin.squareRadius,
      squareGap: skin.squareGap,
      squareTexture: skin.squareTexture,
      coordMode: skin.coordMode,
      lightSquareImage: skin.lightSquareImage,
      darkSquareImage: skin.darkSquareImage,
      squareImageTint: skin.squareImageTint
    });
    setSqPresetName('');
    setNotice({ type: 'ok', text: `Đã lưu preset ô cờ “${name}” vào IndexedDB.` });
  };

  const handleSinglePieceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !targetPiece) return;
    try {
      const loaded = await loadImageFilePreservingGif(file, { maxDim: 280 });
      const storedRef = await putMediaData(`skin:piece:${targetPiece}`, loaded.dataUrl);
      commit(
        { ...skin, customPieces: { ...skin.customPieces, [targetPiece]: storedRef } },
        `Đã thay skin cho quân ${targetPiece}${loaded.isAnimatedOrVector ? ' (giữ nguyên GIF/SVG)' : ''}.`,
        loaded.warning
      );
    } catch {
      setNotice({ type: 'error', text: 'Không thể tải ảnh quân cờ.' });
    } finally {
      setTargetPiece(null);
    }
  };

  const handleBatchPieceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const updated = { ...skin.customPieces };
    const matchedCodes: string[] = [];
    let firstWarning: string | undefined;

    for (const file of files) {
      const code = matchPieceCodeFromFilename(file.name);
      if (!code) continue;
      try {
        const loaded = await loadImageFilePreservingGif(file, { maxDim: 280 });
        if (loaded.warning && !firstWarning) firstWarning = loaded.warning;
        updated[code] = await putMediaData(`skin:piece:${code}`, loaded.dataUrl);
        matchedCodes.push(code);
      } catch {
        // skip unreadable file
      }
    }

    if (matchedCodes.length === 0) {
      setNotice({
        type: 'error',
        text: 'Không tìm thấy file khớp tên (ví dụ: wK.png, wQ.gif, bN.svg...).'
      });
      return;
    }

    commit(
      { ...skin, customPieces: updated },
      `Đã tự động gán ${matchedCodes.length} quân cờ: ${matchedCodes.join(', ')}.`,
      firstWarning
    );
  };

  const resetOnePiece = (code: PieceCode) => {
    const updated = { ...skin.customPieces };
    delete updated[code];
    const presetMeta = PIECE_SKIN_PRESETS.find((p) => p.id === (skin.piecePreset ?? 'classic'));
    commit(
      { ...skin, customPieces: updated },
      `Đã gỡ skin riêng của quân ${code} (quay về ${presetMeta?.name ?? 'Staunton cổ điển'}).`
    );
  };

  const handleSavePiecePreset = () => {
    const name = piecePresetName.trim() || `Bộ quân ${savedPiecePresets.length + 1}`;
    onSavePiecePreset(name, skin.piecePreset ?? 'classic', { ...skin.customPieces });
    setPiecePresetName('');
    setNotice({
      type: 'ok',
      text: `Đã lưu bộ quân “${name}” vào thư viện IndexedDB.`
    });
  };

  const handleConfirmRenamePiecePreset = (id: string) => {
    const trimmed = editingPiecePresetName.trim();
    if (!trimmed) {
      setEditingPiecePresetId(null);
      return;
    }
    onRenamePiecePreset(id, trimmed);
    setEditingPiecePresetId(null);
    setNotice({ type: 'ok', text: `Đã đổi tên bộ quân thành “${trimmed}”.` });
  };

  const handleSavePreset = () => {
    const name = presetName.trim() || `Giao diện ${savedPresets.length + 1}`;
    onSavePreset(name, skin);
    setPresetName('');
    setNotice({ type: 'ok', text: `Đã lưu bộ skin “${name}” vào thư viện IndexedDB.` });
  };

  const handleExportJson = async () => {
    setBusyBackup(true);
    try {
      const json = await buildFullBackupJson();
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadTextFile(
        `co-vua-waifu-backup-${dateStr}.json`,
        json,
        'application/json;charset=utf-8'
      );
      setNotice({
        type: 'ok',
        text: 'Đã xuất JSON sao lưu toàn bộ nhân vật, ảnh/GIF, viền, skin, preset và tiến độ.'
      });
      onBackupExported?.();
    } catch {
      setNotice({ type: 'error', text: 'Không thể xuất file sao lưu JSON.' });
    } finally {
      setBusyBackup(false);
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusyBackup(true);
    try {
      const raw = await file.text();
      const res = await onImportBackup(raw);
      setNotice({ type: res.ok ? 'ok' : 'error', text: res.message });
      if (res.ok) {
        const bytes = await estimateMediaStorageBytes();
        setMediaSizeBytes(bytes);
      }
    } catch {
      setNotice({ type: 'error', text: 'Không thể đọc tệp JSON.' });
    } finally {
      setBusyBackup(false);
    }
  };

  const renderPieceGrid = (
    items: Array<{ code: PieceCode; type: PieceSymbol }>,
    color: PieceColor,
    title: string
  ) => {
    const activePreset = skin.piecePreset ?? 'classic';
    return (
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-slate-300">{title}</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {items.map(({ code, type }) => {
            const hasCustom = Boolean(skin.customPieces[code]);
            const sqBg = color === 'w' ? skin.darkSquare : skin.lightSquare;
            return (
              <div
                key={code}
                className={`relative flex flex-col items-center gap-1.5 rounded-[6px] bg-[#111317] border p-2.5 ${
                  hasCustom ? 'border-[#c8a96e]/55' : 'border-[#ebe4d6]/14'
                }`}
              >
                {hasCustom && (
                  <span className="absolute top-1 right-1 px-1 py-0.5 rounded bg-[#c8a96e]/20 border border-[#c8a96e]/45 text-[9px] font-semibold text-[#F3D78E] leading-none">
                    Riêng
                  </span>
                )}
                <div
                  className="w-12 h-12 rounded-[6px] flex items-center justify-center p-1 overflow-hidden"
                  style={{ backgroundColor: sqBg }}
                >
                  <ChessPieceSvg
                    color={color}
                    type={type}
                    piecePreset={activePreset}
                    customPieces={resolvedSkin.customPieces}
                    squareIsLight={color !== 'w'}
                  />
                </div>
                <div className="text-[11px] font-medium text-slate-200 leading-tight">
                  {PIECE_LABELS_VI[type]}{' '}
                  <span className="font-mono text-[10px] text-[#9a958b]">{code}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTargetPiece(code);
                    singlePieceRef.current?.click();
                  }}
                  className="w-full py-1 px-2 rounded-md bg-white/[0.08] hover:bg-[#c8a96e]/40 text-[10.5px] font-medium text-white cursor-pointer"
                >
                  Đổi
                </button>
                {hasCustom && (
                  <button
                    type="button"
                    onClick={() => resetOnePiece(code)}
                    aria-label={`Gỡ skin quân ${code}`}
                    className="w-full py-1 px-1.5 rounded-md bg-rose-500/12 hover:bg-rose-500/25 border border-rose-400/25 text-[9.5px] font-medium text-rose-200 cursor-pointer leading-tight"
                  >
                    Gỡ skin quân này
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 transition-colors duration-200 ${
        tab === 'page' ? 'bg-black/35' : 'bg-black/75'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Tùy chỉnh Skin tách lớp và sao lưu dữ liệu"
    >
      <div className="modal-animate ed-modal-shell w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Unified Editorial Modal Header */}
        <div className="ed-modal-header">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#ede8de]">
              Giao diện / Skin & Sao lưu
            </h2>
            <p className="text-[11px] text-[#9a958b] mt-0.5">
              Nền trang · Bàn cờ · Khung lớn · Ô cờ · Quân cờ · Sao lưu JSON
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cài đặt skin"
            className="p-1.5 rounded-[4px] text-[#9a958b] hover:text-[#ede8de] hover:bg-[#ebe4d6]/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Unified Underline Tabs */}
        <div className="flex items-center justify-between gap-2 px-5 ed-tablist overflow-x-auto custom-scroll">
          <div className="flex items-center gap-1 min-w-0" role="tablist">
            {([
              { id: 'page', label: 'Nền trang' },
              { id: 'board', label: 'Bàn cờ' },
              { id: 'frame', label: 'Khung lớn' },
              { id: 'squares', label: 'Ô cờ' },
              { id: 'pieces', label: 'Quân cờ' },
              { id: 'backup', label: 'Sao lưu JSON' }
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className="ed-tab"
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab !== 'backup' && tab !== 'page' && tab !== 'squares' && (
            <button
              type="button"
              onClick={() => commit(DEFAULT_SKIN, 'Đã đặt lại toàn bộ giao diện bàn cờ về mặc định.')}
              className="flex items-center gap-1 py-1 px-2 text-[11px] text-[#9a958b] hover:text-[#ede8de] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Đặt lại
            </button>
          )}
        </div>

        {notice && (
          <div
            className={`mx-5 mt-2.5 px-3 py-1.5 text-xs bg-[#111317] border border-[#ebe4d6]/14 border-l-2 rounded-[4px] ${
              notice.type === 'error'
                ? 'border-l-[#c96f6b] text-[#f2cfcd]'
                : notice.type === 'warn'
                  ? 'border-l-[#c8a96e] text-[#e5cfa0]'
                  : 'border-l-[#7ea88c] text-[#ede8de]'
            }`}
            role="status"
          >
            {notice.text}
          </div>
        )}

        <div className="p-5 overflow-y-auto custom-scroll space-y-5 flex-1">
          {/* LAYER: Page Backdrop / Full-screen Wallpaper */}
          {tab === 'page' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold text-white">Preset nền trang toàn màn hình</h3>
                  <p className="text-[11px] text-[#9a958b]">
                    Độc lập hoàn toàn với nền bàn cờ & khung panel
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onPreviewWallpaper?.(null);
                    commitPageBg(DEFAULT_PAGE_BG, 'Đã đặt lại nền trang về mặc định.');
                  }}
                  className="inline-flex items-center gap-1 py-1.5 px-2.5 rounded-[6px] text-[11px] bg-white/[0.06] hover:bg-white/[0.12] border border-[#ebe4d6]/14 text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Đặt lại nền trang
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {PAGE_BG_PRESETS.map((preset) => {
                  const active = pageBg.presetId === preset.id && !pageBg.image;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        const clearedImage = Boolean(pageBg.image);
                        onPreviewWallpaper?.(null);
                        commitPageBg(
                          {
                            ...pageBg,
                            presetId: preset.id,
                            color: preset.color,
                            gradient: preset.gradient,
                            overlayTone: preset.overlayTone,
                            overlayOpacity: preset.overlayOpacity,
                            image: '',
                            lockedManual: true
                          },
                          clearedImage
                            ? `Đã chuyển sang nền “${preset.name}” và tạm gỡ ảnh nền để hiện đúng preset.`
                            : `Đã chọn nền trang “${preset.name}”.`
                        );
                      }}
                      className={`flex flex-col gap-1.5 p-2 rounded-[6px] border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#c8a96e] bg-[#1d2128]'
                          : 'border-[#ebe4d6]/14 bg-[#111317] hover:border-[#ebe4d6]/28'
                      }`}
                    >
                      <div
                        className="h-11 w-full rounded-[6px] border border-[#ebe4d6]/14"
                        style={{
                          backgroundColor: preset.color,
                          backgroundImage: preset.gradient
                        }}
                      />
                      <span className="text-[11px] font-medium text-slate-200 truncate">
                        {preset.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Manual color + Auto by Waifu */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="flex items-center justify-between gap-3 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-3.5 py-2.5 cursor-pointer">
                  <span>Màu nền thủ công</span>
                  <input
                    type="color"
                    data-testid="page-bg-color-input"
                    value={safeHex(pageBg.color, '#111317')}
                    onInput={(e) => {
                      const val = (e.target as HTMLInputElement).value;
                      onPreviewWallpaper?.(null);
                      commitPageBg({
                        ...pageBg,
                        presetId: 'manual',
                        color: val,
                        gradient: '',
                        image: '',
                        lockedManual: true
                      });
                    }}
                    onChange={(e) => {
                      const clearedImage = Boolean(pageBg.image);
                      onPreviewWallpaper?.(null);
                      commitPageBg(
                        {
                          ...pageBg,
                          presetId: 'manual',
                          color: e.target.value,
                          gradient: '',
                          image: '',
                          lockedManual: true
                        },
                        clearedImage ? 'Đã đổi sang màu nền thủ công và gỡ ảnh nền cũ.' : undefined
                      );
                    }}
                    className="w-7 h-7 bg-transparent border-0 cursor-pointer"
                  />
                </label>

                <div className="flex flex-col justify-center gap-1 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-3.5 py-2">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span className="text-[11px] text-slate-200">Tự động theo nhân vật</span>
                    <input
                      type="checkbox"
                      checked={pageBg.autoByWaifu}
                      onChange={(e) =>
                        commitPageBg(
                          {
                            ...pageBg,
                            autoByWaifu: e.target.checked,
                            lockedManual: e.target.checked ? false : pageBg.lockedManual
                          },
                          e.target.checked
                            ? `Đã bật tự đổi nền theo nhân vật (${activeWaifuName}).`
                            : 'Đã tắt tự đổi nền theo nhân vật.'
                        )
                      }
                      className="accent-[#c8a96e] w-4 h-4 cursor-pointer"
                    />
                  </label>
                  <span className="text-[10px] text-[#9a958b] truncate">
                    {activeWaifuPageBgPreset
                      ? `${activeWaifuName}: preset ${activeWaifuPageBgPreset}`
                      : `${activeWaifuName}: chưa khai báo PAGE_BG trong .txt`}
                  </span>
                </div>
              </div>

              {pageBg.autoByWaifu && pageBg.lockedManual && (
                <div className="flex items-center justify-between gap-2 rounded-[6px] bg-amber-500/10 border border-amber-400/25 px-3 py-2 text-[11px] text-amber-200">
                  <span>Đang khóa thủ công (không bị nhân vật ghi đè).</span>
                  <button
                    type="button"
                    onClick={() =>
                      commitPageBg({ ...pageBg, lockedManual: false }, 'Đã mở khóa để tự theo nhân vật.')
                    }
                    className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 font-medium cursor-pointer whitespace-nowrap"
                  >
                    Theo nhân vật
                  </button>
                </div>
              )}

              {/* Fullscreen wallpaper image/GIF upload */}
              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-white">
                      Ảnh / GIF nền toàn màn hình (lưu IndexedDB)
                    </h3>
                    <p className="text-[11px] text-[#9a958b]">
                      Dùng lớp nền cố định phía sau để GIF chạy mượt không giật khi cuộn
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => pageWallpaperRef.current?.click()}
                      className="flex items-center gap-1.5 py-1.5 px-3 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-medium cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      Tải ảnh/GIF
                    </button>
                    <input
                      ref={pageWallpaperRef}
                      type="file"
                      accept={ACCEPTED_MEDIA}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) handleUploadPageWallpaper(f);
                      }}
                      className="sr-only"
                    />
                    {pageBg.image && (
                      <button
                        type="button"
                      onClick={() => {
                        onPreviewWallpaper?.(null);
                        commitPageBg(
                          { ...pageBg, image: '', presetId: DEFAULT_PAGE_BG.presetId, gradient: PAGE_BG_PRESETS[0].gradient },
                          'Đã xóa ảnh nền trang.'
                        );
                      }}
                      className="p-1.5 rounded-[6px] text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                      aria-label="Xóa ảnh nền trang"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    )}
                  </div>
                </div>

                {resolvedPageBgImage && (
                  <div className="relative h-20 w-full rounded-[6px] overflow-hidden border border-[#ebe4d6]/18">
                    <img
                      src={resolvedPageBgImage}
                      alt=""
                      className="w-full h-full object-cover"
                      style={{
                        opacity: pageBg.opacity,
                        filter: pageBg.blur > 0 ? `blur(${pageBg.blur}px)` : undefined
                      }}
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor:
                          pageBg.overlayTone === 'light'
                            ? `rgba(241, 245, 249, ${pageBg.overlayOpacity})`
                            : `rgba(6, 8, 15, ${pageBg.overlayOpacity})`
                      }}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <label className="flex flex-col gap-1 bg-[#171a20] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2">
                    <span className="text-[11px] text-slate-300">
                      Độ mờ nền: <strong className="font-mono text-[#c8a96e]">{Math.round(pageBg.opacity * 100)}%</strong>
                    </span>
                    <input
                      type="range"
                      data-testid="page-bg-opacity-slider"
                      min={0}
                      max={1}
                      step={0.05}
                      value={pageBg.opacity}
                      onInput={(e) => commitPageBg({ ...pageBg, opacity: Number((e.target as HTMLInputElement).value) })}
                      onChange={(e) => commitPageBg({ ...pageBg, opacity: Number(e.target.value) })}
                      className="w-full accent-[#c8a96e]"
                    />
                  </label>
                  <label className="flex flex-col gap-1 bg-[#171a20] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2">
                    <span className="text-[11px] text-slate-300">
                      Độ nhòe (Blur): <strong className="font-mono text-[#c8a96e]">{pageBg.blur}px</strong>
                    </span>
                    <input
                      type="range"
                      data-testid="page-bg-blur-slider"
                      min={0}
                      max={24}
                      step={1}
                      value={pageBg.blur}
                      onInput={(e) => commitPageBg({ ...pageBg, blur: Number((e.target as HTMLInputElement).value) })}
                      onChange={(e) => commitPageBg({ ...pageBg, blur: Number(e.target.value) })}
                      className="w-full accent-[#c8a96e]"
                    />
                  </label>
                  <label className="flex flex-col gap-1 bg-[#171a20] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2">
                    <span className="text-[11px] text-slate-300">
                      Lớp phủ: <strong className="font-mono text-[#c8a96e]">{Math.round(pageBg.overlayOpacity * 100)}%</strong>
                    </span>
                    <input
                      type="range"
                      data-testid="page-bg-overlay-slider"
                      min={0}
                      max={0.85}
                      step={0.05}
                      value={pageBg.overlayOpacity}
                      onInput={(e) => commitPageBg({ ...pageBg, overlayOpacity: Number((e.target as HTMLInputElement).value) })}
                      onChange={(e) => commitPageBg({ ...pageBg, overlayOpacity: Number(e.target.value) })}
                      className="w-full accent-[#c8a96e]"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-[#9a958b]">Tông lớp phủ:</span>
                  {(['dark', 'light'] as const).map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => commitPageBg({ ...pageBg, overlayTone: tone })}
                      className={`px-2.5 py-1 rounded-[6px] border font-medium cursor-pointer ${
                        pageBg.overlayTone === tone
                          ? 'bg-[#c8a96e] border-[#c8a96e] text-[#111317] font-semibold'
                          : 'bg-[#171a20] border-[#ebe4d6]/14 text-slate-300 hover:border-[#ebe4d6]/28'
                      }`}
                    >
                      {tone === 'dark' ? 'Phủ tối' : 'Phủ sáng'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* LAYER: Board Background & Board Border */}
          {tab === 'board' && (
            <div className="space-y-4">
              {/* Board background image/GIF */}
              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-white">Nền bàn cờ (PNG/JPG/WEBP/SVG/GIF)</h3>
                    <p className="text-[11px] text-[#9a958b]">Giữ nguyên GIF động mượt và lưu trong IndexedDB</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => bgInputRef.current?.click()}
                      className="flex items-center gap-1.5 py-1.5 px-3 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-medium cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      Tải nền
                    </button>
                    <input
                      ref={bgInputRef}
                      type="file"
                      accept={ACCEPTED_MEDIA}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) handleUploadImage(f, 'skin:boardImage', 'boardImage', 'nền bàn cờ');
                      }}
                      className="sr-only"
                    />
                    {skin.boardImage && (
                      <button
                        type="button"
                        onClick={() => commit({ ...skin, boardImage: '' }, 'Đã xóa ảnh nền bàn cờ.')}
                        className="p-1.5 rounded-[6px] text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                        aria-label="Xóa ảnh nền bàn cờ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {resolvedSkin.boardImage && (
                  <div className="flex items-center gap-3 pt-1">
                    <img
                      src={resolvedSkin.boardImage}
                      alt=""
                      className="w-14 h-14 rounded-[6px] object-cover border border-[#ebe4d6]/18 shrink-0"
                    />
                    <label className="flex-1 text-xs space-y-1">
                      <span className="text-slate-300">
                        Độ hiện nền: <strong className="font-mono text-[#c8a96e]">{Math.round(skin.boardImageOpacity * 100)}%</strong>
                      </span>
                      <input
                        type="range"
                        min={0.25}
                        max={1}
                        step={0.05}
                        value={skin.boardImageOpacity}
                        onChange={(e) => commit({ ...skin, boardImageOpacity: Number(e.target.value) })}
                        className="w-full accent-[#c8a96e]"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Board Border */}
              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-white">Viền bàn cờ</h3>
                    <p className="text-[11px] text-[#9a958b]">Chỉnh màu, độ dày, bo góc hoặc tải ảnh khung viền bàn cờ</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => boardBorderInputRef.current?.click()}
                      className="flex items-center gap-1.5 py-1.5 px-3 rounded-[6px] bg-white/[0.08] hover:bg-white/[0.14] border border-[#ebe4d6]/14 text-xs text-white cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      Ảnh viền
                    </button>
                    <input
                      ref={boardBorderInputRef}
                      type="file"
                      accept={ACCEPTED_MEDIA}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) handleUploadImage(f, 'skin:boardBorderImage', 'boardBorderImage', 'ảnh viền bàn cờ');
                      }}
                      className="sr-only"
                    />
                    {skin.boardBorderImage && (
                      <button
                        type="button"
                        onClick={() => commit({ ...skin, boardBorderImage: '' }, 'Đã gỡ ảnh viền bàn cờ.')}
                        className="p-1.5 rounded-[6px] text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                        aria-label="Xóa ảnh viền bàn cờ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <label className="flex items-center justify-between bg-[#171a20] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2 cursor-pointer">
                    <span>Màu viền</span>
                    <input
                      type="color"
                      value={safeHex(skin.boardBorderColor, '#3b425c')}
                      onChange={(e) => commit({ ...skin, boardBorderColor: e.target.value })}
                      className="w-7 h-7 bg-transparent border-0 cursor-pointer"
                    />
                  </label>
                  <label className="flex flex-col gap-1 bg-[#171a20] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2">
                    <span className="text-[11px] text-slate-300">
                      Độ dày: <strong className="font-mono text-[#c8a96e]">{skin.boardBorderWidth ?? 2}px</strong>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={12}
                      step={1}
                      value={skin.boardBorderWidth ?? 2}
                      onChange={(e) => commit({ ...skin, boardBorderWidth: Number(e.target.value) })}
                      className="w-full accent-[#c8a96e]"
                    />
                  </label>
                  <label className="flex flex-col gap-1 bg-[#171a20] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2">
                    <span className="text-[11px] text-slate-300">
                      Bo góc: <strong className="font-mono text-[#c8a96e]">{skin.boardRadius ?? 12}px</strong>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={28}
                      step={2}
                      value={skin.boardRadius ?? 12}
                      onChange={(e) => commit({ ...skin, boardRadius: Number(e.target.value) })}
                      className="w-full accent-[#c8a96e]"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* LAYER: Outer Arena / Panel Frame Background & Border */}
          {tab === 'frame' && (
            <div className="space-y-4">
              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-white">Nền khung lớn (PNG/JPG/WEBP/SVG/GIF)</h3>
                    <p className="text-[11px] text-[#9a958b]">Tùy chỉnh nền ngoài toàn màn hình bàn cờ & khung panel</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => frameBgInputRef.current?.click()}
                      className="flex items-center gap-1.5 py-1.5 px-3 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-medium cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      Tải nền khung
                    </button>
                    <input
                      ref={frameBgInputRef}
                      type="file"
                      accept={ACCEPTED_MEDIA}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) handleUploadImage(f, 'skin:frameBgImage', 'frameBgImage', 'nền khung lớn', 1440);
                      }}
                      className="sr-only"
                    />
                    {skin.frameBgImage && (
                      <button
                        type="button"
                        onClick={() => commit({ ...skin, frameBgImage: '' }, 'Đã xóa nền khung lớn.')}
                        className="p-1.5 rounded-[6px] text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                        aria-label="Xóa ảnh nền khung lớn"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="flex items-center justify-between bg-[#171a20] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2 cursor-pointer">
                    <span>Màu nền panel</span>
                    <input
                      type="color"
                      value={safeHex(skin.frameBgColor, '#171a20')}
                      onChange={(e) => commit({ ...skin, frameBgColor: e.target.value })}
                      className="w-7 h-7 bg-transparent border-0 cursor-pointer"
                    />
                  </label>
                  <label className="flex flex-col gap-1 bg-[#171a20] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2">
                    <span className="text-[11px] text-slate-300">
                      Độ hiện ảnh nền khung: <strong className="font-mono text-[#c8a96e]">{Math.round((skin.frameBgOpacity ?? 0.3) * 100)}%</strong>
                    </span>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={skin.frameBgOpacity ?? 0.3}
                      onChange={(e) => commit({ ...skin, frameBgOpacity: Number(e.target.value) })}
                      className="w-full accent-[#c8a96e]"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3.5 space-y-3">
                <h3 className="text-xs font-semibold text-white">Viền khung lớn</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="flex items-center justify-between bg-[#171a20] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2 cursor-pointer">
                    <span>Màu viền khung</span>
                    <input
                      type="color"
                      value={safeHex(skin.frameBorderColor, '#2e3650')}
                      onChange={(e) => commit({ ...skin, frameBorderColor: e.target.value })}
                      className="w-7 h-7 bg-transparent border-0 cursor-pointer"
                    />
                  </label>
                  <label className="flex flex-col gap-1 bg-[#171a20] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2">
                    <span className="text-[11px] text-slate-300">
                      Độ dày viền khung: <strong className="font-mono text-[#c8a96e]">{skin.frameBorderWidth ?? 1}px</strong>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={6}
                      step={1}
                      value={skin.frameBorderWidth ?? 1}
                      onChange={(e) => commit({ ...skin, frameBorderWidth: Number(e.target.value) })}
                      className="w-full accent-[#c8a96e]"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* LAYER: Chess Squares (Expanded Turn 7) */}
          {tab === 'squares' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  Preset ô cờ có sẵn ({BOARD_SKIN_PRESETS.length} mẫu)
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    commit(
                      { ...skin, ...SQUARE_ONLY_DEFAULTS },
                      'Đã đặt lại riêng ô cờ về mặc định (giữ nguyên nền bàn cờ & quân cờ).'
                    )
                  }
                  className="inline-flex items-center gap-1 py-1.5 px-2.5 rounded-[6px] text-[11px] bg-white/[0.06] hover:bg-white/[0.12] border border-[#ebe4d6]/14 text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Đặt lại ô cờ về mặc định
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {BOARD_SKIN_PRESETS.map((preset) => {
                  const active =
                    skin.lightSquare.toLowerCase() === preset.lightSquare.toLowerCase() &&
                    skin.darkSquare.toLowerCase() === preset.darkSquare.toLowerCase() &&
                    (skin.squareTexture ?? 'flat') === (preset.squareTexture ?? 'flat') &&
                    !skin.lightSquareImage &&
                    !skin.darkSquareImage;
                  const texL = buildSquareTextureImage(preset.squareTexture, true);
                  const texD = buildSquareTextureImage(preset.squareTexture, false);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        commit(
                          {
                            ...skin,
                            lightSquare: preset.lightSquare,
                            darkSquare: preset.darkSquare,
                            lastMoveLightColor: preset.lastMoveLightColor ?? skin.lastMoveLightColor,
                            lastMoveDarkColor: preset.lastMoveDarkColor ?? skin.lastMoveDarkColor,
                            selectedSquareColor: preset.selectedSquareColor ?? skin.selectedSquareColor,
                            checkSquareColor: preset.checkSquareColor ?? skin.checkSquareColor,
                            legalHintColor: preset.legalHintColor ?? skin.legalHintColor,
                            squareOpacity: preset.squareOpacity ?? 1,
                            squareRadius: preset.squareRadius ?? 0,
                            squareGap: preset.squareGap ?? 0,
                            squareTexture: preset.squareTexture ?? 'flat',
                            lightSquareImage: '',
                            darkSquareImage: ''
                          },
                          `Đã chọn preset ô cờ “${preset.name}”.`
                        )
                      }
                      className={`flex flex-col gap-1.5 p-2 rounded-[6px] border transition-colors cursor-pointer text-left ${
                        active
                          ? 'bg-[#1d2128] border-[#c8a96e]'
                          : 'bg-[#111317] border-[#ebe4d6]/14 hover:border-[#ebe4d6]/28'
                      }`}
                    >
                      <div
                        className="grid grid-cols-4 aspect-[2/1] rounded-md overflow-hidden w-full border border-[#ebe4d6]/14 bg-[#111317]"
                        style={{ gap: preset.squareGap ? '1px' : undefined }}
                      >
                        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                          const isL = (Math.floor(i / 4) + (i % 4)) % 2 === 0;
                          return (
                            <span
                              key={i}
                              style={{
                                backgroundColor: isL ? preset.lightSquare : preset.darkSquare,
                                backgroundImage: isL ? texL : texD,
                                opacity: preset.squareOpacity ?? 1,
                                borderRadius: preset.squareRadius ? '2px' : undefined
                              }}
                            />
                          );
                        })}
                      </div>
                      <span className="text-[11px] font-medium text-slate-200 truncate">
                        {preset.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Save/Apply custom square preset (IndexedDB) */}
              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3 space-y-2.5">
                <div className="text-[11px] font-semibold text-slate-200">
                  Preset ô cờ cá nhân (lưu IndexedDB)
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sqPresetName}
                    onChange={(e) => setSqPresetName(e.target.value)}
                    placeholder="Tên preset ô cờ hiện tại..."
                    className="flex-1 min-w-0 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/18 px-3 py-1.5 text-xs text-white outline-none focus:border-[#c8a96e]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveSquarePreset}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#c8a96e]/20 hover:bg-[#c8a96e]/30 border border-[#c8a96e]/45 text-[#e5cfa0] text-xs font-medium whitespace-nowrap cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Lưu ô cờ
                  </button>
                </div>
                {savedSquarePresets.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {savedSquarePresets.map((sp) => (
                      <div
                        key={sp.id}
                        className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 pl-2 pr-1 py-1 text-[11px]"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            commit(
                              { ...skin, ...sp.config },
                              `Đã áp dụng preset ô cờ “${sp.name}”.`
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white cursor-pointer"
                        >
                          <span className="flex rounded overflow-hidden w-5 h-3 border border-[#ebe4d6]/18">
                            <span className="w-1/2" style={{ backgroundColor: sp.config.lightSquare || skin.lightSquare }} />
                            <span className="w-1/2" style={{ backgroundColor: sp.config.darkSquare || skin.darkSquare }} />
                          </span>
                          <span>{sp.name}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSquarePreset(sp.id)}
                          aria-label={`Xóa preset ô cờ ${sp.name}`}
                          className="p-0.5 text-[#9a958b] hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Extra colors */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-2 border-t border-[#ebe4d6]/12">
                <label className="flex items-center justify-between gap-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-2.5 py-2 cursor-pointer">
                  <span className="text-[11px]">Ô sáng</span>
                  <input
                    type="color"
                    value={safeHex(skin.lightSquare, '#ded9e8')}
                    onChange={(e) => commit({ ...skin, lightSquare: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-2.5 py-2 cursor-pointer">
                  <span className="text-[11px]">Ô tối</span>
                  <input
                    type="color"
                    value={safeHex(skin.darkSquare, '#4e597c')}
                    onChange={(e) => commit({ ...skin, darkSquare: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-2.5 py-2 cursor-pointer">
                  <span className="text-[11px]">Nước cuối (sáng)</span>
                  <input
                    type="color"
                    value={safeHex(skin.lastMoveLightColor, '#c8a96e')}
                    onChange={(e) => commit({ ...skin, lastMoveLightColor: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-2.5 py-2 cursor-pointer">
                  <span className="text-[11px]">Nước cuối (tối)</span>
                  <input
                    type="color"
                    value={safeHex(skin.lastMoveDarkColor, '#b89448')}
                    onChange={(e) => commit({ ...skin, lastMoveDarkColor: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-2.5 py-2 cursor-pointer">
                  <span className="text-[11px]">Ô đang chọn</span>
                  <input
                    type="color"
                    value={safeHex(skin.selectedSquareColor, '#c8a96e')}
                    onChange={(e) => commit({ ...skin, selectedSquareColor: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-2.5 py-2 cursor-pointer">
                  <span className="text-[11px]">Ô bị chiếu</span>
                  <input
                    type="color"
                    value={safeHex(skin.checkSquareColor, '#e11d48')}
                    onChange={(e) => commit({ ...skin, checkSquareColor: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-2.5 py-2 cursor-pointer">
                  <span className="text-[11px]">Gợi ý / chấm đi</span>
                  <input
                    type="color"
                    value={safeHex(skin.legalHintColor, '#c8a96e')}
                    onChange={(e) => commit({ ...skin, legalHintColor: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
                <div className="flex items-center justify-between gap-1 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-2.5 py-2">
                  <span className="text-[11px]">Tọa độ</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="color"
                      value={safeHex(skin.coordColor, '#e2e8f0')}
                      onChange={(e) => commit({ ...skin, coordColor: e.target.value })}
                      className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                    />
                    {skin.coordColor && (
                      <button
                        type="button"
                        onClick={() => commit({ ...skin, coordColor: '' }, 'Đã bật màu tọa độ tự động.')}
                        className="text-[9.5px] text-[#9a958b] hover:text-white cursor-pointer"
                        title="Tự động tương phản"
                      >
                        Tự
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Material sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="flex flex-col gap-1 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2.5">
                  <span className="text-[11px] text-slate-300">
                    Độ mờ ô cờ: <strong className="font-mono text-[#c8a96e]">{Math.round((skin.squareOpacity ?? 1) * 100)}%</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.04}
                    value={skin.squareOpacity ?? 1}
                    onChange={(e) => commit({ ...skin, squareOpacity: Number(e.target.value) })}
                    className="w-full accent-[#c8a96e]"
                  />
                </label>
                <label className="flex flex-col gap-1 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2.5">
                  <span className="text-[11px] text-slate-300">
                    Bo góc ô: <strong className="font-mono text-[#c8a96e]">{skin.squareRadius ?? 0}px</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={skin.squareRadius ?? 0}
                    onChange={(e) => commit({ ...skin, squareRadius: Number(e.target.value) })}
                    className="w-full accent-[#c8a96e]"
                  />
                </label>
                <label className="flex flex-col gap-1 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-3 py-2.5">
                  <span className="text-[11px] text-slate-300">
                    Khe hở ô: <strong className="font-mono text-[#c8a96e]">{skin.squareGap ?? 0}px</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={4}
                    step={1}
                    value={skin.squareGap ?? 0}
                    onChange={(e) => commit({ ...skin, squareGap: Number(e.target.value) })}
                    className="w-full accent-[#c8a96e]"
                  />
                </label>
              </div>

              {/* Texture & Coord Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-slate-200">Họa tiết / Finish ô cờ</div>
                  <div className="flex flex-wrap gap-1.5">
                    {TEXTURE_OPTIONS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => commit({ ...skin, squareTexture: t.id })}
                        className={`px-2 py-1 rounded-[6px] text-[10.5px] font-medium border cursor-pointer ${
                          (skin.squareTexture ?? 'flat') === t.id
                            ? 'bg-[#c8a96e] border-[#c8a96e] text-[#111317] font-semibold'
                            : 'bg-[#171a20] border-[#ebe4d6]/14 text-slate-300 hover:border-[#ebe4d6]/28'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-slate-200">Vị trí chữ tọa độ (a–h / 1–8)</div>
                  <div className="flex flex-wrap gap-1.5">
                    {COORD_MODE_OPTIONS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => commit({ ...skin, coordMode: c.id })}
                        className={`px-2.5 py-1 rounded-[6px] text-[10.5px] font-medium border cursor-pointer ${
                          (skin.coordMode ?? 'inside') === c.id
                            ? 'bg-[#c8a96e] border-[#c8a96e] text-[#111317] font-semibold'
                            : 'bg-[#171a20] border-[#ebe4d6]/14 text-slate-300 hover:border-[#ebe4d6]/28'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Upload Image / GIF skin specifically for Light & Dark squares */}
              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3.5 space-y-3">
                <div>
                  <h3 className="text-xs font-semibold text-white">
                    Upload ảnh / GIF riêng cho Ô sáng & Ô tối (IndexedDB)
                  </h3>
                  <p className="text-[11px] text-[#9a958b]">
                    Hiển thị dạng cover giữ nguyên animation GIF, có thể pha màu phủ nhẹ
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center justify-between gap-2 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 p-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      {resolvedSkin.lightSquareImage ? (
                        <img
                          src={resolvedSkin.lightSquareImage}
                          alt=""
                          className="w-9 h-9 rounded object-cover border border-[#ebe4d6]/18 shrink-0"
                        />
                      ) : (
                        <span
                          className="w-9 h-9 rounded border border-[#ebe4d6]/18 shrink-0"
                          style={{ backgroundColor: skin.lightSquare }}
                        />
                      )}
                      <span className="text-xs text-slate-200 truncate">Skin ô sáng</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => lightSqImgRef.current?.click()}
                        className="px-2 py-1 rounded bg-[#c8a96e] hover:bg-[#d8bc85] text-[10.5px] text-[#111317] font-medium cursor-pointer"
                      >
                        Tải
                      </button>
                      {skin.lightSquareImage && (
                        <button
                          type="button"
                          onClick={() => commit({ ...skin, lightSquareImage: '' }, 'Đã gỡ ảnh ô sáng.')}
                          aria-label="Xóa ảnh ô sáng"
                          className="p-1 text-rose-300 hover:bg-rose-500/15 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <input
                      ref={lightSqImgRef}
                      type="file"
                      accept={ACCEPTED_MEDIA}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) handleUploadImage(f, 'skin:lightSquareImage', 'lightSquareImage', 'ảnh ô sáng', 400);
                      }}
                      className="sr-only"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 p-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      {resolvedSkin.darkSquareImage ? (
                        <img
                          src={resolvedSkin.darkSquareImage}
                          alt=""
                          className="w-9 h-9 rounded object-cover border border-[#ebe4d6]/18 shrink-0"
                        />
                      ) : (
                        <span
                          className="w-9 h-9 rounded border border-[#ebe4d6]/18 shrink-0"
                          style={{ backgroundColor: skin.darkSquare }}
                        />
                      )}
                      <span className="text-xs text-slate-200 truncate">Skin ô tối</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => darkSqImgRef.current?.click()}
                        className="px-2 py-1 rounded bg-[#c8a96e] hover:bg-[#d8bc85] text-[10.5px] text-[#111317] font-medium cursor-pointer"
                      >
                        Tải
                      </button>
                      {skin.darkSquareImage && (
                        <button
                          type="button"
                          onClick={() => commit({ ...skin, darkSquareImage: '' }, 'Đã gỡ ảnh ô tối.')}
                          aria-label="Xóa ảnh ô tối"
                          className="p-1 text-rose-300 hover:bg-rose-500/15 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <input
                      ref={darkSqImgRef}
                      type="file"
                      accept={ACCEPTED_MEDIA}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) handleUploadImage(f, 'skin:darkSquareImage', 'darkSquareImage', 'ảnh ô tối', 400);
                      }}
                      className="sr-only"
                    />
                  </div>
                </div>

                {(skin.lightSquareImage || skin.darkSquareImage) && (
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="text-[11px] text-slate-300">
                      Lớp màu phủ lên ảnh ô: <strong className="font-mono text-[#c8a96e]">{Math.round((skin.squareImageTint ?? 0.25) * 100)}%</strong>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={skin.squareImageTint ?? 0.25}
                      onChange={(e) => commit({ ...skin, squareImageTint: Number(e.target.value) })}
                      className="w-full accent-[#c8a96e]"
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          {/* LAYER: Chess Pieces (6 Vector Presets + Hybrid Custom Overrides + Saved IndexedDB Presets) */}
          {tab === 'pieces' && (
            <div className="space-y-4">
              {/* Built-in Vector Presets */}
              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-white">
                      Bộ Preset quân cờ vector (chọn 1 chạm)
                    </h3>
                    <p className="text-[11px] text-[#9a958b] mt-0.5">
                      Đổi preset nền không làm mất ảnh/GIF quân cờ bạn đã tải đè riêng (chế độ lai/hybrid).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      commit(
                        { ...skin, piecePreset: 'classic', customPieces: {} },
                        'Đã đặt lại bộ quân về Staunton cổ điển mặc định.'
                      )
                    }
                    className="inline-flex items-center gap-1 py-1.5 px-2.5 rounded-[6px] bg-white/[0.06] hover:bg-white/[0.12] border border-[#ebe4d6]/14 text-[11px] text-slate-200 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Đặt lại mặc định
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {PIECE_SKIN_PRESETS.map((preset) => {
                    const active = (skin.piecePreset ?? 'classic') === preset.id;
                    const customCount = Object.keys(skin.customPieces).length;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        data-testid={`piece-preset-${preset.id}`}
                        onClick={() =>
                          commit(
                            { ...skin, piecePreset: preset.id },
                            customCount > 0
                              ? `Đã chọn bộ quân “${preset.name}” (giữ nguyên ${customCount} quân tùy chỉnh đè lên).`
                              : `Đã áp dụng bộ quân “${preset.name}”.`
                          )
                        }
                        className={`flex flex-col gap-2 p-2.5 rounded-[6px] border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#c8a96e] bg-[#1d2128]'
                            : 'border-[#ebe4d6]/14 bg-[#111317] hover:border-[#ebe4d6]/28'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className="w-7 h-7 rounded-md flex items-center justify-center p-0.5"
                              style={{ backgroundColor: skin.darkSquare }}
                            >
                              <ChessPieceSvg
                                color="w"
                                type="k"
                                piecePreset={preset.id}
                                squareIsLight={false}
                              />
                            </span>
                            <span
                              className="w-7 h-7 rounded-md flex items-center justify-center p-0.5"
                              style={{ backgroundColor: skin.lightSquare }}
                            >
                              <ChessPieceSvg
                                color="w"
                                type="q"
                                piecePreset={preset.id}
                                squareIsLight={true}
                              />
                            </span>
                            <span
                              className="w-7 h-7 rounded-md flex items-center justify-center p-0.5"
                              style={{ backgroundColor: skin.lightSquare }}
                            >
                              <ChessPieceSvg
                                color="b"
                                type="n"
                                piecePreset={preset.id}
                                squareIsLight={true}
                              />
                            </span>
                          </div>
                          {active && (
                            <span className="px-1.5 py-0.5 rounded-[3px] bg-[#c8a96e] text-[9.5px] font-semibold text-[#111317] whitespace-nowrap shrink-0">
                              Đang dùng
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-semibold text-slate-100 truncate">
                            {preset.name}
                          </div>
                          <div className="text-[10px] text-[#9a958b] leading-snug mt-0.5">
                            {preset.shortDesc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Saved Custom Piece Presets (IndexedDB) */}
              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3.5 space-y-2.5">
                <div>
                  <h3 className="text-xs font-semibold text-white">
                    Preset quân cờ tùy chỉnh đã lưu (IndexedDB)
                  </h3>
                  <p className="text-[11px] text-[#9a958b] mt-0.5">
                    Lưu lại cả bộ vector nền + các quân PNG/GIF đang đè lên để áp dụng nhanh về sau.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={piecePresetName}
                    onChange={(e) => setPiecePresetName(e.target.value)}
                    placeholder="Tên bộ quân (vd: Neo + Hậu GIF)..."
                    className="flex-1 rounded-[6px] bg-[#171a20] border border-white/12 px-3 py-1.5 text-xs text-white placeholder:text-[#9a958b] focus:outline-none focus:border-[#c8a96e]"
                  />
                  <button
                    type="button"
                    onClick={handleSavePiecePreset}
                    className="ed-btn-primary px-3 py-1.5 whitespace-nowrap"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Lưu bộ đang dùng
                  </button>
                </div>

                {savedPiecePresets.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {savedPiecePresets.map((pr) => {
                      const baseMeta = PIECE_SKIN_PRESETS.find((p) => p.id === pr.piecePreset);
                      const overrideCount = Object.keys(pr.customPieces ?? {}).length;
                      const isEditing = editingPiecePresetId === pr.id;
                      return (
                        <div
                          key={pr.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            {isEditing ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={editingPiecePresetName}
                                  onChange={(e) => setEditingPiecePresetName(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleConfirmRenamePiecePreset(pr.id);
                                    if (e.key === 'Escape') setEditingPiecePresetId(null);
                                  }}
                                  autoFocus
                                  className="flex-1 min-w-0 rounded bg-[#111317] border border-[#c8a96e] px-2 py-0.5 text-xs text-white focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleConfirmRenamePiecePreset(pr.id)}
                                  className="px-2 py-0.5 rounded bg-[#c8a96e] text-[#111317] text-[10.5px] font-medium cursor-pointer"
                                >
                                  Lưu
                                </button>
                              </div>
                            ) : (
                              <>
                                <div className="font-medium text-slate-100 truncate">{pr.name}</div>
                                <div className="text-[10px] text-[#9a958b]">
                                  Nền: {baseMeta?.name ?? pr.piecePreset}
                                  {overrideCount > 0 ? ` · +${overrideCount} quân tùy chỉnh` : ''}
                                </div>
                              </>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                commit(
                                  {
                                    ...skin,
                                    piecePreset: pr.piecePreset,
                                    customPieces: { ...(pr.customPieces ?? {}) }
                                  },
                                  `Đã áp dụng preset quân cờ “${pr.name}”.`
                                )
                              }
                              className="px-2.5 py-1 rounded-md bg-white/[0.08] hover:bg-[#c8a96e] text-[10.5px] font-medium text-white cursor-pointer"
                            >
                              Áp dụng
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPiecePresetId(pr.id);
                                setEditingPiecePresetName(pr.name);
                              }}
                              aria-label={`Đổi tên bộ quân ${pr.name}`}
                              className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeletePiecePreset(pr.id);
                                setNotice({ type: 'ok', text: `Đã xóa bộ quân “${pr.name}”.` });
                              }}
                              aria-label={`Xóa bộ quân ${pr.name}`}
                              className="p-1.5 rounded-md text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Batch upload + reset custom overrides */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3.5">
                <div className="min-w-0 flex-1">
                  <h3 className="text-xs font-semibold text-white">
                    Tải hàng loạt nhiều file quân cờ (PNG/JPG/WEBP/SVG/GIF)
                  </h3>
                  <p className="text-[11px] text-[#9a958b] mt-0.5">
                    Tự gán theo tên file: <span className="font-mono text-slate-200">wK.png</span>,{' '}
                    <span className="font-mono text-slate-200">wQ.gif</span>,{' '}
                    <span className="font-mono text-slate-200">bN.svg</span>… (sẽ đè lên preset đang chọn).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => batchInputRef.current?.click()}
                    className="flex items-center gap-1.5 py-2 px-3 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-medium whitespace-nowrap cursor-pointer"
                  >
                    <FolderUp className="w-3.5 h-3.5" />
                    Chọn bộ ảnh
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      commit(
                        { ...skin, customPieces: {} },
                        'Đã gỡ toàn bộ ảnh quân cờ tải riêng (giữ nguyên preset vector).'
                      )
                    }
                    className="py-2 px-3 rounded-[6px] bg-white/[0.06] hover:bg-white/[0.12] border border-[#ebe4d6]/14 text-slate-200 text-xs whitespace-nowrap cursor-pointer"
                  >
                    Gỡ hết ảnh riêng
                  </button>
                </div>
                <input
                  ref={batchInputRef}
                  type="file"
                  accept={ACCEPTED_MEDIA}
                  multiple
                  onChange={handleBatchPieceUpload}
                  className="sr-only"
                />
                <input
                  ref={singlePieceRef}
                  type="file"
                  accept={ACCEPTED_MEDIA}
                  onChange={handleSinglePieceUpload}
                  className="sr-only"
                />
              </div>

              {renderPieceGrid(WHITE_PIECES, 'w', 'Quân Trắng (wK, wQ, wR, wB, wN, wP)')}
              {renderPieceGrid(BLACK_PIECES, 'b', 'Quân Đen (bK, bQ, bR, bB, bN, bP)')}
            </div>
          )}

          {/* LAYER: Preset Library & Full JSON Backup */}
          {tab === 'backup' && (
            <div className="space-y-4">
              {/* Save current skin preset into IndexedDB library */}
              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-4 space-y-2.5">
                <h3 className="text-xs font-semibold text-white">
                  Thư viện preset skin cá nhân (IndexedDB)
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={presetName}
                    onChange={(e) => setPresetName(e.target.value)}
                    placeholder="Tên bộ skin hiện tại..."
                    className="flex-1 min-w-0 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/18 px-3 py-1.5 text-xs text-white outline-none focus:border-[#c8a96e]"
                  />
                  <button
                    type="button"
                    onClick={handleSavePreset}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#c8a96e]/20 hover:bg-[#c8a96e]/30 border border-[#c8a96e]/45 text-[#e5cfa0] text-xs font-medium whitespace-nowrap cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Lưu skin
                  </button>
                </div>

                {savedPresets.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {savedPresets.map((sp) => (
                      <div
                        key={sp.id}
                        className="flex items-center justify-between gap-2 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 px-3 py-2 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => commit(sp.skin, `Đã áp dụng skin “${sp.name}”.`)}
                          className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <span className="flex rounded overflow-hidden w-6 h-4 shrink-0 border border-[#ebe4d6]/18">
                            <span className="w-1/2" style={{ backgroundColor: sp.skin.lightSquare }} />
                            <span className="w-1/2" style={{ backgroundColor: sp.skin.darkSquare }} />
                          </span>
                          <span className="truncate text-slate-200">{sp.name}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePreset(sp.id)}
                          aria-label={`Xóa skin ${sp.name}`}
                          className="p-1 text-[#9a958b] hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#ede8de]">
                  Sao lưu toàn bộ dữ liệu (JSON)
                </h3>
                <p className="text-xs leading-relaxed text-[#9a958b]">
                  Bao gồm toàn bộ nhân vật, thoại, avatar, ảnh CG, viền avatar, skin tách lớp, thư viện preset, điểm thân mật, mốc quan hệ, tỉ số và nhật ký sự kiện.
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <span>Dung lượng ảnh/GIF trong IndexedDB:</span>
                    <span className="font-mono text-[#c8a96e] tabular-nums">
                      {formatBytes(mediaSizeBytes)}
                    </span>
                  </div>
                  {onCleanupOrphans && (
                    <button
                      type="button"
                      disabled={busyBackup}
                      onClick={async () => {
                        setBusyBackup(true);
                        try {
                          const res = await onCleanupOrphans();
                          const bytes = await estimateMediaStorageBytes();
                          setMediaSizeBytes(bytes);
                          setNotice({
                            type: res.orphanCount > 0 ? 'ok' : 'warn',
                            text:
                              res.orphanCount > 0
                                ? `Đã dọn ${res.orphanCount} ảnh/GIF mồ côi, giải phóng ${formatBytes(res.freedBytes)}.`
                                : `Bộ nhớ sạch sẽ — không có ảnh/GIF mồ côi nào (${res.totalKeys} tệp đang dùng).`
                          });
                        } catch {
                          setNotice({ type: 'error', text: 'Không thể dọn bộ nhớ IndexedDB.' });
                        } finally {
                          setBusyBackup(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white/[0.06] hover:bg-white/[0.12] border border-[#ebe4d6]/14 text-[11px] text-amber-200 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Dọn ảnh/GIF mồ côi
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={busyBackup}
                  onClick={handleExportJson}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] disabled:opacity-50 text-[#111317] text-sm font-medium cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Export JSON (Sao lưu)
                </button>
                <button
                  type="button"
                  disabled={busyBackup}
                  onClick={() => importJsonRef.current?.click()}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-[6px] bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-50 border border-[#ebe4d6]/14 text-slate-100 text-sm font-medium cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  Import JSON (Khôi phục)
                </button>
                <input
                  ref={importJsonRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportJson}
                  className="sr-only"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-5 py-3.5 border-t border-[#ebe4d6]/14 bg-[#171a20]">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-sm font-medium cursor-pointer"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
