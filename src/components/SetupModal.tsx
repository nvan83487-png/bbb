import { useState } from 'react';
import { Play, Shuffle, X } from 'lucide-react';
import type {
  AvatarBorderConfig,
  ConquestDifficulty,
  SidePreference,
  WaifuCharacter,
  WaifuProgress
} from '../types/chess';
import { CONQUEST_DIFFICULTIES, getRelationshipStatus } from '../utils/waifuSystems';
import { WaifuAvatar } from './WaifuAvatar';

interface SetupModalProps {
  waifus: WaifuCharacter[];
  activeWaifuId: string;
  sidePreference: SidePreference;
  difficulty: ConquestDifficulty;
  progressMap: Record<string, WaifuProgress>;
  mediaMap: Record<string, string>;
  borderByWaifu: Record<string, AvatarBorderConfig>;
  onStart: (waifuId: string, side: SidePreference, difficulty: ConquestDifficulty) => void;
  onClose: () => void;
}

function resolveMedia(ref: string | undefined, mediaMap: Record<string, string>): string {
  if (!ref) return '';
  if (ref.startsWith('idb:')) return mediaMap[ref] ?? '';
  return ref;
}

export function SetupModal({
  waifus,
  activeWaifuId,
  sidePreference,
  difficulty,
  progressMap,
  mediaMap,
  borderByWaifu,
  onStart,
  onClose
}: SetupModalProps) {
  const [selectedWaifuId, setSelectedWaifuId] = useState<string>(activeWaifuId);
  const [selectedSide, setSelectedSide] = useState<SidePreference>(sidePreference);
  const [selectedDiff, setSelectedDiff] = useState<ConquestDifficulty>(difficulty);
  const [randomWaifuMode, setRandomWaifuMode] = useState<boolean>(false);

  const handleRandomPick = () => {
    if (waifus.length === 0) return;
    const picked = waifus[Math.floor(Math.random() * waifus.length)];
    setSelectedWaifuId(picked.id);
    setRandomWaifuMode(true);
  };

  const handleConfirm = () => {
    const finalWaifuId = randomWaifuMode
      ? waifus[Math.floor(Math.random() * waifus.length)]?.id ?? selectedWaifuId
      : selectedWaifuId;
    onStart(finalWaifuId, selectedSide, selectedDiff);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Thiết lập ván mới"
    >
      <div className="modal-animate ed-modal-shell w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Unified Editorial Modal Header */}
        <div className="ed-modal-header">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#ede8de]">
              Ván mới / Setup
            </h2>
            <p className="text-[11px] text-[#9a958b] mt-0.5">
              Chọn đối thủ, phe thi đấu và mức độ chinh phục trước khi bắt đầu
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ thiết lập"
            className="p-1.5 rounded-[4px] text-[#9a958b] hover:text-[#ede8de] hover:bg-[#ebe4d6]/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5">
          {/* 1. Side Selection */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-200">Chọn phe thi đấu</h3>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Chọn phe">
              {([
                { id: 'w', label: 'Cầm Trắng', desc: 'Đi trước', dot: 'bg-slate-100 border border-slate-400' },
                { id: 'b', label: 'Cầm Đen', desc: 'Xoay bàn, AI đi trước', dot: 'bg-slate-900 border border-slate-400' },
                { id: 'random', label: 'Ngẫu nhiên', desc: '50/50 Trắng - Đen' }
              ] as const).map((opt) => {
                const active = selectedSide === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSide(opt.id)}
                    className={`flex flex-col items-center gap-1 rounded-[6px] p-3 border text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1d2128] border-[#c8a96e] text-white'
                        : 'bg-[#111317] border-[#ebe4d6]/14 text-slate-300 hover:border-[#ebe4d6]/28'
                    }`}
                  >
                    {'dot' in opt ? (
                      <span className={`w-4 h-4 rounded-full ${opt.dot}`} aria-hidden="true" />
                    ) : (
                      <Shuffle className="w-4 h-4 text-[#c8a96e]" aria-hidden="true" />
                    )}
                    <span className="text-xs font-semibold">{opt.label}</span>
                    <span className="text-[10px] text-[#9a958b]">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Conquest Difficulty (Affection & Event multiplier ONLY) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-200">Độ khó chinh phục</h3>
              <span className="text-[10px] text-[#9a958b]">
                Chỉ nhân điểm thân mật & tỉ lệ sự kiện (giữ nguyên ELO gốc của đối thủ)
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label="Độ khó chinh phục">
              {CONQUEST_DIFFICULTIES.map((diff) => {
                const active = selectedDiff === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedDiff(diff.id)}
                    className={`flex flex-col items-start gap-0.5 rounded-[6px] p-2.5 border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#c8a96e]/18 border-[#c8a96e]/55 text-[#e5cfa0]'
                        : 'bg-[#111317] border-[#ebe4d6]/14 text-slate-300 hover:border-[#ebe4d6]/28'
                    }`}
                  >
                    <span className="text-xs font-semibold">{diff.label}</span>
                    <span className="text-[10px] text-[#9a958b] leading-snug">
                      {diff.shortDesc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Opponent Selection or Random */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-200">
                Chọn đối thủ ({waifus.length})
              </h3>
              <button
                type="button"
                onClick={handleRandomPick}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] text-[11px] font-medium border cursor-pointer transition-colors ${
                  randomWaifuMode
                    ? 'bg-[#c8a96e]/22 border-[#c8a96e]/55 text-[#e5cfa0]'
                    : 'bg-white/[0.05] hover:bg-white/[0.1] border-[#ebe4d6]/14 text-slate-200'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
                {randomWaifuMode ? 'Đang bật: Random đối thủ' : 'Random đối thủ'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[240px] overflow-y-auto custom-scroll pr-1">
              {waifus.map((w) => {
                const active = !randomWaifuMode && selectedWaifuId === w.id;
                const prog = progressMap[w.id];
                const rel = getRelationshipStatus(w, prog?.affection ?? 0);
                const borderCfg = borderByWaifu[w.id];
                const resolvedBorder = borderCfg
                  ? { ...borderCfg, frameImage: resolveMedia(borderCfg.frameImage, mediaMap) }
                  : undefined;

                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      setRandomWaifuMode(false);
                      setSelectedWaifuId(w.id);
                    }}
                    className={`flex items-center gap-3 p-2.5 rounded-[6px] border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1d2128] border-[#c8a96e]'
                        : 'bg-[#111317] border-[#ebe4d6]/14 hover:border-[#ebe4d6]/28'
                    }`}
                  >
                    <WaifuAvatar
                      src={resolveMedia(w.avatar, mediaMap)}
                      name={w.name}
                      emotion="neutral"
                      accentColor={w.accentColor}
                      borderConfig={resolvedBorder}
                      sizeClass="w-12 h-12"
                      shape="rounded"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-sm font-bold text-[#ede8de] truncate">
                        {w.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#c8a96e]">
                        ELO {w.elo} · <span className="font-sans text-[#9a958b]">{w.role}</span>
                      </div>
                      <div className="text-[10px] text-pink-200/85 truncate">
                        Mốc {rel.current.level}: {rel.current.name} ({prog?.affection ?? 0} điểm)
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-[#ebe4d6]/14 bg-[#171a20]">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-4 rounded-[6px] bg-white/[0.06] hover:bg-white/[0.12] border border-[#ebe4d6]/14 text-slate-200 text-xs font-medium cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 py-2 px-5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-semibold cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Bắt đầu ván mới
          </button>
        </div>
      </div>
    </div>
  );
}
