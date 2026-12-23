import { useRef, useState } from 'react';
import {
  BookmarkPlus,
  ImagePlus,
  RotateCcw,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import type {
  AvatarBorderConfig,
  SavedBorderPreset,
  WaifuCharacter
} from '../types/chess';
import {
  DEFAULT_BORDER_CONFIG,
  ELO_BORDER_PRESETS,
  getBorderPresetForElo,
  suggestBorderPresetFromTxt
} from '../utils/borderPresets';
import { loadImageFilePreservingGif, putMediaData } from '../utils/mediaStore';
import { WaifuAvatar } from './WaifuAvatar';

interface BorderModalProps {
  waifu: WaifuCharacter;
  avatarUrl: string;
  currentBorder: AvatarBorderConfig;
  mediaMap: Record<string, string>;
  savedPresets: SavedBorderPreset[];
  onApplyBorder: (next: AvatarBorderConfig) => void;
  onSavePreset: (name: string, cfg: AvatarBorderConfig) => void;
  onDeletePreset: (id: string) => void;
  onClose: () => void;
}

const ACCEPTED_MEDIA =
  '.png,.jpg,.jpeg,.webp,.svg,.gif,image/png,image/jpeg,image/webp,image/svg+xml,image/gif';

export function BorderModal({
  waifu,
  avatarUrl,
  currentBorder,
  mediaMap,
  savedPresets,
  onApplyBorder,
  onSavePreset,
  onDeletePreset,
  onClose
}: BorderModalProps) {
  const frameInputRef = useRef<HTMLInputElement>(null);
  const [presetName, setPresetName] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'warn' | 'error'; text: string } | null>(null);

  const resolveFrame = (ref: string) => {
    if (!ref) return '';
    if (ref.startsWith('idb:')) return mediaMap[ref] ?? '';
    return ref;
  };

  const previewConfig: AvatarBorderConfig = {
    ...currentBorder,
    frameImage: resolveFrame(currentBorder.frameImage)
  };

  const update = (patch: Partial<AvatarBorderConfig>, okMsg?: string) => {
    onApplyBorder({ ...currentBorder, ...patch });
    if (okMsg) setNotice({ type: 'ok', text: okMsg });
  };

  const handleUploadFrame = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const loaded = await loadImageFilePreservingGif(file, { maxDim: 512, preserveOriginal: true });
      const ref = await putMediaData(`border:frame:${Date.now()}`, loaded.dataUrl);
      update(
        { frameImage: ref, presetId: 'custom-frame' },
        loaded.warning ? undefined : `Đã tải ảnh viền ngoài${loaded.isAnimatedOrVector ? ' (giữ GIF/SVG mượt)' : ''}.`
      );
      if (loaded.warning) {
        setNotice({ type: 'warn', text: loaded.warning });
      }
    } catch {
      setNotice({ type: 'error', text: 'Không thể đọc tệp viền ngoài này.' });
    }
  };

  const handleSaveToLibrary = () => {
    const name = presetName.trim() || `Viền ${waifu.name.split(' ')[0]} ${savedPresets.length + 1}`;
    onSavePreset(name, currentBorder);
    setPresetName('');
    setNotice({ type: 'ok', text: `Đã lưu preset “${name}” vào thư viện IndexedDB.` });
  };

  const eloSuggested = getBorderPresetForElo(waifu.elo);
  const txtSuggested = suggestBorderPresetFromTxt(
    waifu.elo,
    waifu.borderStyle,
    waifu.role,
    waifu.personality
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Đổi viền Avatar và preset theo ELO"
    >
      <div className="modal-animate ed-modal-shell w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Unified Editorial Modal Header */}
        <div className="ed-modal-header">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#ede8de]">
              Đổi viền Avatar — {waifu.name}
            </h2>
            <p className="text-[11px] text-[#9a958b] mt-0.5">
              Preset theo ELO, gợi ý từ style .txt, tải viền ngoài (PNG/SVG/GIF) & lưu thư viện IndexedDB
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ đổi viền"
            className="p-1.5 rounded-[4px] text-[#9a958b] hover:text-[#ede8de] hover:bg-[#ebe4d6]/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5">
          {notice && (
            <div
              role="status"
              className={`px-3.5 py-2 rounded-[6px] text-xs border ${
                notice.type === 'error'
                  ? 'bg-rose-500/15 border-rose-400/30 text-rose-200'
                  : notice.type === 'warn'
                    ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                    : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
              }`}
            >
              {notice.text}
            </div>
          )}

          {/* Live Preview & Quick Auto Suggest */}
          <div className="flex flex-col sm:flex-row items-center gap-5 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-4">
            <div className="p-3 flex items-center justify-center shrink-0">
              <WaifuAvatar
                src={avatarUrl}
                name={waifu.name}
                emotion="neutral"
                accentColor={waifu.accentColor}
                borderConfig={previewConfig}
                sizeClass="w-24 h-24"
                shape="rounded"
              />
            </div>

            <div className="flex-1 space-y-2.5 text-center sm:text-left">
              <div className="text-xs text-slate-300">
                ELO gốc: <strong className="font-mono text-[#c8a96e]">{waifu.elo}</strong>
                {waifu.borderStyle && (
                  <span className="ml-2 text-[11px] text-amber-300">
                    · Style .txt: <strong>{waifu.borderStyle}</strong>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <button
                  type="button"
                  onClick={() => update(eloSuggested.config, `Đã áp dụng preset theo ELO: ${eloSuggested.name}.`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-medium cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Theo ELO ({eloSuggested.name})
                </button>
                <button
                  type="button"
                  onClick={() => update(txtSuggested.config, `Đã áp dụng gợi ý style .txt: ${txtSuggested.name}.`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-slate-100 text-xs font-medium cursor-pointer"
                >
                  Gợi ý .txt ({txtSuggested.name})
                </button>
                <button
                  type="button"
                  onClick={() => update(DEFAULT_BORDER_CONFIG, 'Đã đặt lại viền mặc định.')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] text-[#9a958b] hover:text-white text-xs cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Mặc định
                </button>
              </div>
            </div>
          </div>

          {/* ELO Presets */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-200">Preset viền theo ELO</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ELO_BORDER_PRESETS.map((preset) => {
                const active = currentBorder.presetId === preset.id && !currentBorder.frameImage;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => update(preset.config, `Đã chọn preset ${preset.name}.`)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-[6px] border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1d2128] border-[#c8a96e]'
                        : 'bg-[#111317] border-[#ebe4d6]/14 hover:border-[#ebe4d6]/28'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-[6px] shrink-0 bg-[#1B2135]"
                      style={{
                        border: `${preset.config.width}px ${preset.config.style} ${preset.config.color}`,
                        boxShadow: `0 0 ${preset.config.glowSize * 0.6}px ${preset.config.glowColor}`
                      }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-slate-100 truncate">
                        {preset.name}
                      </div>
                      <div className="text-[10px] font-mono text-[#9a958b]">{preset.tierLabel}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Manual Border Tuning */}
          <div className="space-y-3 pt-2 border-t border-[#ebe4d6]/14">
            <h3 className="text-xs font-semibold text-slate-200">Tùy chỉnh thủ công</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="flex flex-col gap-1 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-2.5">
                <span className="text-[11px] text-[#9a958b]">Màu viền</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={currentBorder.color.startsWith('#') ? currentBorder.color : '#c8a96e'}
                    onChange={(e) => update({ color: e.target.value, presetId: 'custom' })}
                    className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                  />
                  <span className="font-mono text-[10px] text-slate-300 uppercase">
                    {currentBorder.color.slice(0, 7)}
                  </span>
                </div>
              </label>

              <label className="flex flex-col gap-1 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-2.5">
                <span className="text-[11px] text-[#9a958b]">Kiểu viền</span>
                <select
                  value={currentBorder.style}
                  onChange={(e) =>
                    update({
                      style: e.target.value as AvatarBorderConfig['style'],
                      presetId: 'custom'
                    })
                  }
                  className="bg-[#171a20] border border-[#ebe4d6]/18 rounded-[6px] px-2 py-1 text-xs text-white outline-none"
                >
                  <option value="solid">Liền nét</option>
                  <option value="double">Nét đôi</option>
                  <option value="dashed">Nét đứt</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-2.5">
                <span className="text-[11px] text-[#9a958b]">
                  Độ dày: <strong className="text-[#c8a96e] font-mono">{currentBorder.width}px</strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={8}
                  step={1}
                  value={currentBorder.width}
                  onChange={(e) => update({ width: Number(e.target.value), presetId: 'custom' })}
                  className="w-full accent-[#c8a96e]"
                />
              </label>

              <label className="flex flex-col gap-1 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-2.5">
                <span className="text-[11px] text-[#9a958b]">
                  Phát sáng: <strong className="text-[#c8a96e] font-mono">{currentBorder.glowSize}</strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={32}
                  step={2}
                  value={currentBorder.glowSize}
                  onChange={(e) => update({ glowSize: Number(e.target.value), presetId: 'custom' })}
                  className="w-full accent-[#c8a96e]"
                />
              </label>
            </div>
          </div>

          {/* Uploaded Outer Frame Image/GIF + Scale / Offset */}
          <div className="space-y-3 pt-2 border-t border-[#ebe4d6]/14">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-slate-200">
                  Tải ảnh viền ngoài (PNG/JPG/WEBP/SVG/GIF)
                </h3>
                <p className="text-[11px] text-[#9a958b]">
                  Khung PNG trong suốt hoặc GIF động đè bên ngoài avatar, chỉnh tỉ lệ & vị trí mượt
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => frameInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-medium cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  Tải viền ngoài
                </button>
                <input
                  ref={frameInputRef}
                  type="file"
                  accept={ACCEPTED_MEDIA}
                  onChange={handleUploadFrame}
                  className="sr-only"
                />
                {currentBorder.frameImage && (
                  <button
                    type="button"
                    onClick={() => update({ frameImage: '' }, 'Đã gỡ ảnh viền ngoài.')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] text-rose-300 hover:bg-rose-500/15 text-xs cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Gỡ ảnh
                  </button>
                )}
              </div>
            </div>

            {currentBorder.frameImage && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3 text-xs">
                <label className="space-y-1">
                  <span className="text-slate-300">
                    Scale: <strong className="font-mono text-[#c8a96e]">{Math.round(currentBorder.frameScale * 100)}%</strong>
                  </span>
                  <input
                    type="range"
                    min={0.8}
                    max={1.8}
                    step={0.02}
                    value={currentBorder.frameScale}
                    onChange={(e) => update({ frameScale: Number(e.target.value) })}
                    className="w-full accent-[#c8a96e]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300">
                    Offset X: <strong className="font-mono text-[#c8a96e]">{currentBorder.frameOffsetX}px</strong>
                  </span>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={1}
                    value={currentBorder.frameOffsetX}
                    onChange={(e) => update({ frameOffsetX: Number(e.target.value) })}
                    className="w-full accent-[#c8a96e]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300">
                    Offset Y: <strong className="font-mono text-[#c8a96e]">{currentBorder.frameOffsetY}px</strong>
                  </span>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={1}
                    value={currentBorder.frameOffsetY}
                    onChange={(e) => update({ frameOffsetY: Number(e.target.value) })}
                    className="w-full accent-[#c8a96e]"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Saved Border Preset Library (IndexedDB) */}
          <div className="space-y-2.5 pt-2 border-t border-[#ebe4d6]/14">
            <h3 className="text-xs font-semibold text-slate-200">
              Thư viện preset đã lưu (IndexedDB)
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Đặt tên cho viền hiện tại..."
                className="flex-1 min-w-0 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 px-3 py-1.5 text-xs text-white placeholder:text-[#9a958b] outline-none focus:border-[#c8a96e]"
              />
              <button
                type="button"
                onClick={handleSaveToLibrary}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#c8a96e]/20 hover:bg-[#c8a96e]/30 border border-[#c8a96e]/45 text-[#e5cfa0] text-xs font-medium whitespace-nowrap cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Lưu preset
              </button>
            </div>

            {savedPresets.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {savedPresets.map((sp) => (
                  <div
                    key={sp.id}
                    className="flex items-center justify-between gap-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-3 py-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => update(sp.config, `Đã áp dụng preset “${sp.name}”.`)}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left hover:text-white cursor-pointer"
                    >
                      <span
                        className="w-6 h-6 rounded-md shrink-0 bg-[#1B2135]"
                        style={{
                          border: `${Math.min(3, sp.config.width || 1)}px ${sp.config.style} ${sp.config.color}`
                        }}
                      />
                      <span className="truncate font-medium text-slate-200">{sp.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePreset(sp.id)}
                      aria-label={`Xóa preset ${sp.name}`}
                      className="p-1 text-[#9a958b] hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-5 py-3.5 border-t border-[#ebe4d6]/14 bg-[#171a20]">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-semibold cursor-pointer"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
