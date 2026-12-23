import { useRef, useState } from 'react';
import {
  Download,
  FileCode2,
  PencilLine,
  Plus,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import type { MatchStats, WaifuCharacter, WaifuProgress } from '../types/chess';
import { SAMPLE_WAIFU_TXT } from '../data/defaultWaifus';
import { getAiDifficultyProfile } from '../utils/chessAi';
import {
  formatTxtValidationReport,
  formatWaifuTxt,
  validateWaifuTxtDetailed,
  type TxtValidationIssue
} from '../utils/waifuParser';
import { getRelationshipStatus } from '../utils/waifuSystems';
import { downloadTextFile } from '../utils/storage';
import { buildStandaloneHtml } from '../utils/standaloneExport';
import { WaifuAvatar } from './WaifuAvatar';

interface RosterModalProps {
  waifus: WaifuCharacter[];
  activeWaifuId: string;
  statsMap: Record<string, MatchStats>;
  progressMap: Record<string, WaifuProgress>;
  mediaMap: Record<string, string>;
  onSelect: (id: string) => void;
  onCreateNew: () => void;
  onEdit: (waifu: WaifuCharacter) => void;
  onDelete: (id: string) => void;
  onImportWaifu: (waifu: WaifuCharacter) => void;
  onClose: () => void;
}

export function RosterModal({
  waifus,
  activeWaifuId,
  statsMap,
  progressMap,
  mediaMap,
  onSelect,
  onCreateNew,
  onEdit,
  onDelete,
  onImportWaifu,
  onClose
}: RosterModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [pendingFix, setPendingFix] = useState<{
    filename: string;
    rawText: string;
    issues: TxtValidationIssue[];
  } | null>(null);

  const importValidatedText = (content: string, filename: string) => {
    const detailed = validateWaifuTxtDetailed(content);
    if (!detailed.valid) {
      setPendingFix({
        filename,
        rawText: content,
        issues: detailed.issues
      });
      setNotice({
        type: 'error',
        text: `Phát hiện ${detailed.issues.filter((i) => i.severity === 'error').length} lỗi trong ${filename}. Bạn có thể sửa nhanh ngay bên dưới hoặc tải báo cáo lỗi.`
      });
      return;
    }

    const draft = detailed.draft;
    const newWaifu: WaifuCharacter = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: draft.name.trim(),
      elo: draft.elo,
      role: draft.role.trim(),
      personality: draft.personality.trim() || 'Bí ẩn',
      description: draft.description.trim(),
      avatar: '',
      accentColor: '#c8a96e',
      dialogues: draft.dialogues,
      eventChance: draft.eventChance,
      eventCooldown: draft.eventCooldown,
      cgImages: draft.cgImages,
      relationshipLevels: draft.relationshipLevels,
      midGameEvents: draft.midGameEvents,
      endEvents: draft.endEvents,
      chatDialogues: draft.chatDialogues,
      borderStyle: draft.borderStyle,
      bluffLines: draft.bluffLines,
      fracturedLines: draft.fracturedLines,
      rematchLines: draft.rematchLines
    };

    onImportWaifu(newWaifu);
    setPendingFix(null);
    const warnCount = detailed.issues.filter((i) => i.severity === 'warning').length;
    setNotice({
      type: 'ok',
      text: `Đã thêm đối thủ "${newWaifu.name}" (ELO ${newWaifu.elo})${
        warnCount > 0 ? ` · ${warnCount} cảnh báo nhẹ.` : '.'
      } Bạn có thể bấm Sửa để tải ảnh Avatar.`
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      importValidatedText(String(reader.result ?? ''), file.name);
    };
    reader.onerror = () => {
      setNotice({ type: 'error', text: 'Không đọc được file. Vui lòng thử lại.' });
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDownloadSample = () => {
    downloadTextFile('mau_doi_thu_waifu.txt', SAMPLE_WAIFU_TXT);
    setNotice({ type: 'ok', text: 'Đã tải xuống file mẫu mau_doi_thu_waifu.txt.' });
  };

  const handleExportStandalone = () => {
    const html = buildStandaloneHtml(
      waifus.map((w) => ({
        ...w,
        avatar: mediaMap[w.avatar] || (w.avatar.startsWith('idb:') ? '' : w.avatar)
      }))
    );
    downloadTextFile('co-vua-waifu-standalone.html', html, 'text/html;charset=utf-8');
    setNotice({
      type: 'ok',
      text: 'Đã xuất file co-vua-waifu-standalone.html đầy đủ tính năng (Tailwind & chess.js CDN).'
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Quản lý đối thủ Waifu"
    >
      <div className="modal-animate w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#ebe4d6]/14">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#ede8de]">
              Chọn & Quản lý Đối Thủ
            </h2>
            <p className="text-xs text-[#9a958b] mt-0.5">
              Lưu tự động trong trình duyệt · Hỗ trợ nhập file .txt và ảnh Avatar Base64
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng danh sách đối thủ"
            className="p-2 rounded-[6px] text-[#9a958b] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2 px-5 py-3 bg-[#171a20] border-b border-[#ebe4d6]/14">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 py-2 px-3.5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            + Thêm Đối Thủ (.txt)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,text/plain"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Tải lên file đối thủ .txt"
          />

          <button
            type="button"
            onClick={onCreateNew}
            className="flex items-center gap-2 py-2 px-3.5 rounded-[6px] bg-white/[0.06] hover:bg-white/[0.11] border border-[#ebe4d6]/14 text-slate-100 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tạo / Chỉnh sửa nhanh
          </button>

          <button
            type="button"
            onClick={handleDownloadSample}
            className="flex items-center gap-2 py-2 px-3 rounded-[6px] bg-white/[0.04] hover:bg-white/[0.09] border border-[#ebe4d6]/14 text-slate-300 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Tải file .txt mẫu
          </button>

          <button
            type="button"
            onClick={handleExportStandalone}
            className="flex items-center gap-2 py-2 px-3 rounded-[6px] bg-white/[0.04] hover:bg-white/[0.09] border border-[#ebe4d6]/14 text-[#c8a96e] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ml-auto"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Xuất 1 file .html
          </button>
        </div>

        {/* Feedback notice */}
        {notice && (
          <div
            className={`mx-5 mt-3 px-3.5 py-2.5 rounded-[6px] text-xs border ${
              notice.type === 'error'
                ? 'bg-rose-500/12 border-rose-400/30 text-rose-200'
                : 'bg-emerald-500/12 border-emerald-400/30 text-emerald-200'
            }`}
            role="status"
          >
            {notice.text}
          </div>
        )}

        {/* Inline .txt Error Inspector & Quick Fix */}
        {pendingFix && (
          <div className="mx-5 mt-3 rounded-[6px] bg-[#111317] border border-rose-400/35 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-rose-200">
                Kiểm tra dòng lỗi: {pendingFix.filename}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      `bao_cao_loi_${pendingFix.filename}`,
                      formatTxtValidationReport(pendingFix.issues, pendingFix.filename)
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-white/[0.06] hover:bg-white/[0.12] border border-[#ebe4d6]/14 text-[11px] text-amber-200 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  Tải báo cáo lỗi
                </button>
                <button
                  type="button"
                  onClick={() => setPendingFix(null)}
                  className="px-2 py-1 rounded-[6px] text-[11px] text-[#9a958b] hover:text-white cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>

            <div className="max-h-28 overflow-y-auto custom-scroll space-y-1 text-[11px]">
              {pendingFix.issues.map((iss, idx) => (
                <div
                  key={`${iss.line}-${idx}`}
                  className={iss.severity === 'error' ? 'text-rose-300' : 'text-amber-200'}
                >
                  <strong className="font-mono">Dòng {iss.line}:</strong> {iss.message}
                  {iss.raw ? <span className="opacity-70 font-mono"> ({iss.raw})</span> : null}
                </div>
              ))}
            </div>

            <textarea
              rows={5}
              value={pendingFix.rawText}
              onChange={(e) => {
                const raw = e.target.value;
                const recheck = validateWaifuTxtDetailed(raw);
                setPendingFix((prev) =>
                  prev ? { ...prev, rawText: raw, issues: recheck.issues } : null
                );
              }}
              aria-label="Sửa nhanh nội dung file .txt"
              className="w-full rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/18 px-3 py-2 text-xs font-mono text-slate-100 outline-none focus:border-[#c8a96e]"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => importValidatedText(pendingFix.rawText, pendingFix.filename)}
                className="px-3.5 py-1.5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-medium cursor-pointer"
              >
                Kiểm tra lại & Nhập
              </button>
            </div>
          </div>
        )}

        {/* Roster List */}
        <div className="p-5 overflow-y-auto custom-scroll grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {waifus.map((w) => {
            const isActive = w.id === activeWaifuId;
            const profile = getAiDifficultyProfile(w.elo);
            const st = statsMap[w.id] ?? { wins: 0, draws: 0, losses: 0 };

            return (
              <div
                key={w.id}
                className={`flex flex-col gap-3 rounded-[8px] p-4 border transition-colors ${
                  isActive
                    ? 'bg-[#1B2238] border-[#c8a96e]/65'
                    : 'bg-[#0F1422] border-[#ebe4d6]/14 hover:border-[#ebe4d6]/24'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <WaifuAvatar
                    src={mediaMap[w.avatar] || (w.avatar.startsWith('idb:') ? '' : w.avatar)}
                    name={w.name}
                    emotion={isActive ? 'neutral' : 'defeat'}
                    accentColor={w.accentColor}
                    sizeClass="w-16 h-16"
                    shape="rounded"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-white truncate">
                        {w.name}
                      </h3>
                      {isActive && (
                        <span className="text-[11px] font-medium text-[#c8a96e] shrink-0">
                          Đang chọn
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5 min-w-0">
                      <span className="font-mono font-semibold text-[#c8a96e] tabular-nums whitespace-nowrap shrink-0">
                        ELO {w.elo}
                      </span>
                      <span className="text-slate-600 shrink-0" aria-hidden="true">·</span>
                      <span className="truncate">{w.role}</span>
                    </div>

                    <p className="text-[11px] text-[#9a958b] mt-1 line-clamp-1">
                      {profile.label} · {getRelationshipStatus(w, progressMap[w.id]?.affection ?? 0).current.name} ({progressMap[w.id]?.affection ?? 0}đ)
                    </p>
                  </div>
                </div>

                {w.description && (
                  <p className="text-xs leading-relaxed text-slate-300/85 line-clamp-2">
                    {w.description}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#ebe4d6]/12 mt-auto">
                  <span className="text-[11px] font-mono text-[#9a958b] tabular-nums">
                    {st.wins}T · {st.draws}H · {st.losses}B
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => downloadTextFile(`${w.name.toLowerCase().replace(/\s+/g, '_')}.txt`, formatWaifuTxt(w))}
                      title="Xuất file .txt của nhân vật"
                      aria-label={`Xuất file .txt của ${w.name}`}
                      className="p-2 rounded-[6px] text-[#9a958b] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit(w)}
                      title="Chỉnh sửa thông tin & Avatar"
                      aria-label={`Chỉnh sửa ${w.name}`}
                      className="p-2 rounded-[6px] text-[#9a958b] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <PencilLine className="w-3.5 h-3.5" />
                    </button>

                    {waifus.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDelete(w.id)}
                        title="Xóa đối thủ"
                        aria-label={`Xóa ${w.name}`}
                        className="p-2 rounded-[6px] text-[#9a958b] hover:text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelect(w.id)}
                      className={`py-1.5 px-3 rounded-[6px] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-white/10 text-white hover:bg-white/15'
                          : 'bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317]'
                      }`}
                    >
                      {isActive ? 'Đấu lại' : 'Chọn đấu'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
