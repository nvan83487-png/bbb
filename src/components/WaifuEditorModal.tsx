import { useMemo, useRef, useState } from 'react';
import { AlertTriangle, Download, Heart, ImagePlus, Lock, RotateCcw, Trash2, X } from 'lucide-react';
import type { DialogueCategory, WaifuCharacter, WaifuDialogues, WaifuProgress } from '../types/chess';
import { SAMPLE_WAIFU_TXT } from '../data/defaultWaifus';
import { loadImageFilePreservingGif, putMediaData } from '../utils/mediaStore';
import { downloadTextFile } from '../utils/storage';
import {
  clampElo,
  formatTxtValidationReport,
  formatWaifuTxt,
  parseWaifuTxt,
  validateWaifuDraft,
  validateWaifuTxtDetailed
} from '../utils/waifuParser';
import { WaifuAvatar } from './WaifuAvatar';

interface WaifuEditorModalProps {
  initialWaifu: WaifuCharacter | null;
  progress?: WaifuProgress;
  isThinking?: boolean;
  mediaMap: Record<string, string>;
  onSave: (waifu: WaifuCharacter, isNew: boolean) => void;
  onResetAffection?: (waifuId: string, clearUnlocksAndLogs: boolean) => void;
  onSetLockedRoute?: (waifuId: string, level: number | null) => void;
  onClose: () => void;
}

const DIALOGUE_FIELDS: Array<{ key: DialogueCategory; label: string; placeholder: string }> = [
  { key: 'START', label: 'Bắt đầu ván [DIALOGUE_START]', placeholder: 'Mỗi dòng là một câu thoại...' },
  { key: 'PLAYER_GOOD_MOVE', label: 'Người chơi đi hay [DIALOGUE_PLAYER_GOOD_MOVE]', placeholder: 'Nước đó hay đấy!' },
  { key: 'PLAYER_BLUNDER', label: 'Người chơi đi lỗi [DIALOGUE_PLAYER_BLUNDER]', placeholder: 'Ồ, hở quân rồi kìa!' },
  { key: 'CHECK', label: 'Khi chiếu tướng [DIALOGUE_CHECK]', placeholder: 'Chiếu tướng!' },
  { key: 'CAPTURE', label: 'Khi ăn quân [DIALOGUE_CAPTURE]', placeholder: 'Xin quân này nhé!' },
  { key: 'WIN', label: 'Khi Waifu thắng [DIALOGUE_WIN]', placeholder: 'Em thắng rồi!' },
  { key: 'LOSE', label: 'Khi Waifu thua [DIALOGUE_LOSE]', placeholder: 'Anh chơi giỏi quá!' },
  { key: 'DRAW', label: 'Khi hòa cờ [DIALOGUE_DRAW]', placeholder: 'Ván hòa kịch tính!' }
];

const ACCENT_PRESETS = ['#c8a96e', '#f59e0b', '#e11d48', '#10b981', '#38bdf8'];
const ACCEPTED_MEDIA = '.png,.jpg,.jpeg,.webp,.svg,.gif,image/*';

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function WaifuEditorModal({
  initialWaifu,
  progress,
  isThinking = false,
  mediaMap,
  onSave,
  onResetAffection,
  onSetLockedRoute,
  onClose
}: WaifuEditorModalProps) {
  const isNew = !initialWaifu;
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const cgWinRef = useRef<HTMLInputElement>(null);
  const cgLoseRef = useRef<HTMLInputElement>(null);
  const cgDrawRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<'form' | 'raw'>('form');
  const [charId] = useState(
    () => initialWaifu?.id ?? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  );
  const [name, setName] = useState(initialWaifu?.name ?? '');
  const [elo, setElo] = useState(initialWaifu?.elo ?? 1200);
  const [role, setRole] = useState(initialWaifu?.role ?? '');
  const [personality, setPersonality] = useState(initialWaifu?.personality ?? '');
  const [description, setDescription] = useState(initialWaifu?.description ?? '');
  const [avatar, setAvatar] = useState(initialWaifu?.avatar ?? '');
  const [cgImages, setCgImages] = useState<{ WIN?: string; LOSE?: string; DRAW?: string }>(
    initialWaifu?.cgImages ?? {}
  );
  const [eventChance, setEventChance] = useState(
    Math.round((initialWaifu?.eventChance ?? 0.18) * 100)
  );
  const [eventCooldown, setEventCooldown] = useState(initialWaifu?.eventCooldown ?? 3);
  const [accentColor, setAccentColor] = useState(initialWaifu?.accentColor ?? '#c8a96e');

  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});

  const resolvePreview = (ref?: string) => {
    if (!ref) return '';
    return localPreviews[ref] || mediaMap[ref] || (ref.startsWith('idb:') ? '' : ref);
  };

  const [dialogueTexts, setDialogueTexts] = useState<Record<DialogueCategory, string>>({
    START: (initialWaifu?.dialogues.START ?? []).join('\n'),
    PLAYER_GOOD_MOVE: (initialWaifu?.dialogues.PLAYER_GOOD_MOVE ?? []).join('\n'),
    PLAYER_BLUNDER: (initialWaifu?.dialogues.PLAYER_BLUNDER ?? []).join('\n'),
    CHECK: (initialWaifu?.dialogues.CHECK ?? []).join('\n'),
    CAPTURE: (initialWaifu?.dialogues.CAPTURE ?? []).join('\n'),
    WIN: (initialWaifu?.dialogues.WIN ?? []).join('\n'),
    LOSE: (initialWaifu?.dialogues.LOSE ?? []).join('\n'),
    DRAW: (initialWaifu?.dialogues.DRAW ?? []).join('\n')
  });

  const [rawTxt, setRawTxt] = useState(initialWaifu ? formatWaifuTxt(initialWaifu) : '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [resetStep, setResetStep] = useState<0 | 1>(0);
  const [clearLogsOnReset, setClearLogsOnReset] = useState(true);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const txtValidation = useMemo(
    () => (tab === 'raw' && rawTxt.trim() ? validateWaifuTxtDetailed(rawTxt) : null),
    [tab, rawTxt]
  );

  const buildCurrentDialogues = (): WaifuDialogues => ({
    START: linesToArray(dialogueTexts.START),
    PLAYER_GOOD_MOVE: linesToArray(dialogueTexts.PLAYER_GOOD_MOVE),
    PLAYER_BLUNDER: linesToArray(dialogueTexts.PLAYER_BLUNDER),
    CHECK: linesToArray(dialogueTexts.CHECK),
    CAPTURE: linesToArray(dialogueTexts.CAPTURE),
    WIN: linesToArray(dialogueTexts.WIN),
    LOSE: linesToArray(dialogueTexts.LOSE),
    DRAW: linesToArray(dialogueTexts.DRAW)
  });

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMediaNotice(null);

    try {
      const loaded = await loadImageFilePreservingGif(file, { maxDim: 420, quality: 0.88 });
      const ref = await putMediaData(`avatar:${charId}`, loaded.dataUrl);
      setLocalPreviews((prev) => ({ ...prev, [ref]: loaded.dataUrl }));
      setAvatar(ref);
      if (loaded.warning) setMediaNotice(loaded.warning);
    } catch {
      setMediaNotice('Không thể xử lý ảnh đại diện.');
    }
  };

  const handleCgUpload = async (
    outcome: 'WIN' | 'LOSE' | 'DRAW',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMediaNotice(null);

    try {
      const loaded = await loadImageFilePreservingGif(file, { maxDim: 1080, quality: 0.86 });
      const ref = await putMediaData(`cg:${charId}:${outcome}`, loaded.dataUrl);
      setLocalPreviews((prev) => ({ ...prev, [ref]: loaded.dataUrl }));
      setCgImages((prev) => ({ ...prev, [outcome]: ref }));
      if (loaded.warning) setMediaNotice(loaded.warning);
    } catch {
      setMediaNotice('Không thể tải ảnh CG.');
    }
  };

  const applyRawTxtToForm = (source: string) => {
    const parsed = parseWaifuTxt(source);
    setName(parsed.name);
    setElo(parsed.elo);
    setRole(parsed.role);
    setPersonality(parsed.personality);
    setDescription(parsed.description);
    if (parsed.eventChance !== undefined) {
      setEventChance(Math.round(parsed.eventChance * 100));
    }
    if (parsed.eventCooldown !== undefined) {
      setEventCooldown(parsed.eventCooldown);
    }
    if (parsed.cgImages) {
      setCgImages((prev) => ({ ...prev, ...parsed.cgImages }));
    }
    setDialogueTexts({
      START: parsed.dialogues.START.join('\n'),
      PLAYER_GOOD_MOVE: parsed.dialogues.PLAYER_GOOD_MOVE.join('\n'),
      PLAYER_BLUNDER: parsed.dialogues.PLAYER_BLUNDER.join('\n'),
      CHECK: parsed.dialogues.CHECK.join('\n'),
      CAPTURE: parsed.dialogues.CAPTURE.join('\n'),
      WIN: parsed.dialogues.WIN.join('\n'),
      LOSE: parsed.dialogues.LOSE.join('\n'),
      DRAW: parsed.dialogues.DRAW.join('\n')
    });
    setErrors({});
  };

  const handleSwitchTab = (next: 'form' | 'raw') => {
    if (next === 'raw' && tab === 'form') {
      const currentDialogues = buildCurrentDialogues();
      const hasContent =
        name.trim() ||
        role.trim() ||
        personality.trim() ||
        description.trim() ||
        Object.values(currentDialogues).some((arr) => arr.length > 0);
      if (hasContent) {
        setRawTxt(
          formatWaifuTxt({
            name,
            elo,
            role,
            personality,
            description,
            dialogues: currentDialogues,
            eventChance: eventChance / 100,
            eventCooldown,
            cgImages,
            relationshipLevels: initialWaifu?.relationshipLevels,
            midGameEvents: initialWaifu?.midGameEvents,
            endEvents: initialWaifu?.endEvents,
            chatDialogues: initialWaifu?.chatDialogues,
            borderStyle: initialWaifu?.borderStyle,
            bluffLines: initialWaifu?.bluffLines,
            fracturedLines: initialWaifu?.fracturedLines,
            rematchLines: initialWaifu?.rematchLines
          })
        );
      }
    } else if (next === 'form' && tab === 'raw' && rawTxt.trim()) {
      applyRawTxtToForm(rawTxt);
    }
    setTab(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let draft = parseWaifuTxt('');
    if (tab === 'raw') {
      draft = parseWaifuTxt(rawTxt);
    } else {
      draft = {
        name,
        elo: Number(elo),
        role,
        personality,
        description,
        dialogues: buildCurrentDialogues(),
        eventChance: Math.max(0, Math.min(1, eventChance / 100)),
        eventCooldown: Math.max(1, Math.min(12, eventCooldown)),
        cgImages,
        relationshipLevels: initialWaifu?.relationshipLevels,
        midGameEvents: initialWaifu?.midGameEvents,
        endEvents: initialWaifu?.endEvents,
        chatDialogues: initialWaifu?.chatDialogues,
        borderStyle: initialWaifu?.borderStyle,
        bluffLines: initialWaifu?.bluffLines,
        fracturedLines: initialWaifu?.fracturedLines,
        rematchLines: initialWaifu?.rematchLines
      };
    }

    const validation = validateWaifuDraft(draft);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const saved: WaifuCharacter = {
      id: charId,
      name: draft.name.trim(),
      elo: clampElo(draft.elo),
      role: draft.role.trim(),
      personality: draft.personality.trim() || 'Điềm tĩnh',
      description: draft.description.trim(),
      avatar,
      accentColor,
      isDefault: initialWaifu?.isDefault,
      dialogues: draft.dialogues,
      eventChance: draft.eventChance ?? eventChance / 100,
      eventCooldown: draft.eventCooldown ?? eventCooldown,
      cgImages: {
        ...initialWaifu?.cgImages,
        ...cgImages,
        ...draft.cgImages
      },
      relationshipLevels: draft.relationshipLevels ?? initialWaifu?.relationshipLevels,
      midGameEvents: draft.midGameEvents ?? initialWaifu?.midGameEvents,
      endEvents: draft.endEvents ?? initialWaifu?.endEvents,
      chatDialogues: draft.chatDialogues ?? initialWaifu?.chatDialogues,
      borderStyle: draft.borderStyle ?? initialWaifu?.borderStyle,
      bluffLines: draft.bluffLines ?? initialWaifu?.bluffLines,
      fracturedLines: draft.fracturedLines ?? initialWaifu?.fracturedLines,
      rematchLines: draft.rematchLines ?? initialWaifu?.rematchLines
    };

    onSave(saved, isNew);
  };

  const cgSlots: Array<{ key: 'WIN' | 'LOSE' | 'DRAW'; label: string; refObj: React.RefObject<HTMLInputElement | null> }> = [
    { key: 'WIN', label: 'CG khi Waifu thắng', refObj: cgWinRef },
    { key: 'LOSE', label: 'CG khi bạn thắng', refObj: cgLoseRef },
    { key: 'DRAW', label: 'CG khi hòa cờ', refObj: cgDrawRef }
  ];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/78 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? 'Tạo đối thủ Waifu mới' : 'Chỉnh sửa đối thủ Waifu'}
    >
      <form
        onSubmit={handleSubmit}
        className="modal-animate ed-modal-shell w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Unified Editorial Modal Header */}
        <div className="ed-modal-header">
          <h2 className="font-display text-lg font-semibold text-[#ede8de]">
            {isNew ? 'Tạo đối thủ Waifu mới' : `Chỉnh sửa ${initialWaifu.name}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình chỉnh sửa"
            className="p-1.5 rounded-[4px] text-[#9a958b] hover:text-[#ede8de] hover:bg-[#ebe4d6]/5 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Unified Underline Tabs */}
        <div className="flex items-center justify-between gap-2 px-5 ed-tablist">
          <div className="flex items-center gap-1" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'form'}
              onClick={() => handleSwitchTab('form')}
              className="ed-tab"
            >
              Biểu mẫu chi tiết
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'raw'}
              onClick={() => handleSwitchTab('raw')}
              className="ed-tab"
            >
              Dán mã .txt
            </button>
          </div>
          {tab === 'raw' && (
            <button
              type="button"
              onClick={() => setRawTxt(SAMPLE_WAIFU_TXT)}
              className="text-[11px] text-[#c8a96e] hover:underline cursor-pointer whitespace-nowrap"
            >
              Điền mẫu .txt v2
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto custom-scroll flex flex-col gap-4 flex-1">
          {/* Avatar Upload Row */}
          <div className="flex items-center gap-4 pb-4 border-b border-[#ebe4d6]/12">
            <WaifuAvatar
              src={resolvePreview(avatar)}
              name={name || 'Waifu'}
              emotion="neutral"
              accentColor={accentColor}
              sizeClass="w-20 h-20"
              shape="rounded"
            />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="flex items-center gap-1.5 py-1.5 px-3 rounded-[6px] bg-white/[0.08] hover:bg-white/[0.14] border border-[#ebe4d6]/14 text-xs font-medium text-white transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  Chọn Avatar / GIF
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept={ACCEPTED_MEDIA}
                  onChange={handleAvatarUpload}
                  className="sr-only"
                  aria-label="Tải ảnh avatar"
                />
                {avatar && (
                  <button
                    type="button"
                    onClick={() => setAvatar('')}
                    className="flex items-center gap-1 py-1.5 px-2.5 rounded-[6px] text-xs text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa ảnh
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[#9a958b]">Màu khung:</span>
                {ACCENT_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAccentColor(hex)}
                    aria-label={`Chọn màu ${hex}`}
                    className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                      accentColor === hex ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              {mediaNotice && <p className="text-xs text-amber-300">{mediaNotice}</p>}
            </div>
          </div>

          {tab === 'raw' ? (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="waifu-raw-txt" className="text-xs font-medium text-slate-300">
                  Dán nội dung .txt (Elo 400–3000, hỗ trợ đầy đủ thẻ v1 & v2)
                </label>
                {txtValidation && txtValidation.issues.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile(
                        `bao_cao_loi_${(name || 'waifu').toLowerCase().replace(/\s+/g, '_')}.txt`,
                        formatTxtValidationReport(txtValidation.issues, `${name || 'waifu'}.txt`)
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:underline cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    Tải báo cáo lỗi ({txtValidation.issues.length})
                  </button>
                )}
              </div>
              <textarea
                id="waifu-raw-txt"
                rows={14}
                value={rawTxt}
                onChange={(e) => {
                  setRawTxt(e.target.value);
                  setErrors({});
                }}
                placeholder={SAMPLE_WAIFU_TXT}
                className="w-full rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 focus:border-[#c8a96e] px-3.5 py-3 text-xs font-mono leading-relaxed text-slate-100 outline-none"
              />
              {txtValidation && txtValidation.issues.length > 0 && (
                <div className="rounded-[6px] bg-[#111317] border border-amber-400/30 p-3 space-y-1.5 max-h-36 overflow-y-auto custom-scroll">
                  {txtValidation.issues.map((iss, idx) => (
                    <div
                      key={`${iss.line}-${idx}`}
                      className={`text-[11px] flex items-start gap-2 ${
                        iss.severity === 'error' ? 'text-rose-300' : 'text-amber-200'
                      }`}
                    >
                      <span className="font-mono font-bold shrink-0">D{iss.line}:</span>
                      <span className="min-w-0">
                        {iss.message}
                        {iss.raw && (
                          <code className="block text-[10px] opacity-75 truncate">{iss.raw}</code>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {Object.values(errors).length > 0 && (
                <p className="text-xs text-rose-300">{Object.values(errors)[0]}</p>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="waifu-name" className="text-xs font-medium text-slate-300">
                    Tên đối thủ *
                  </label>
                  <input
                    id="waifu-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((prev) => ({ ...prev, name: '' }));
                    }}
                    placeholder="Ví dụ: Mei Takahashi"
                    className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 focus:border-[#c8a96e] px-3 py-2 text-sm text-white outline-none"
                  />
                  {errors.name && <span className="text-[11px] text-rose-300">{errors.name}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="waifu-elo" className="text-xs font-medium text-slate-300">
                    Chỉ số ELO (400 – 3000) *
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={400}
                      max={3000}
                      step={50}
                      value={Math.min(3000, Math.max(400, elo))}
                      onChange={(e) => setElo(Number(e.target.value))}
                      aria-label="Thanh trượt ELO"
                      className="flex-1 accent-[#c8a96e]"
                    />
                    <input
                      id="waifu-elo"
                      type="number"
                      min={400}
                      max={3000}
                      value={elo}
                      onChange={(e) => setElo(Number(e.target.value))}
                      className="w-20 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 focus:border-[#c8a96e] px-2.5 py-2 text-sm font-mono text-[#c8a96e] tabular-nums outline-none"
                    />
                  </div>
                  {errors.elo && <span className="text-[11px] text-rose-300">{errors.elo}</span>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="waifu-role" className="text-xs font-medium text-slate-300">
                    Vai vế / Danh hiệu *
                  </label>
                  <input
                    id="waifu-role"
                    type="text"
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value);
                      setErrors((prev) => ({ ...prev, role: '' }));
                    }}
                    placeholder="Ví dụ: Học Bá Hội Học Sinh"
                    className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 focus:border-[#c8a96e] px-3 py-2 text-sm text-white outline-none"
                  />
                  {errors.role && <span className="text-[11px] text-rose-300">{errors.role}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="waifu-personality" className="text-xs font-medium text-slate-300">
                    Tính cách
                  </label>
                  <input
                    id="waifu-personality"
                    type="text"
                    value={personality}
                    onChange={(e) => setPersonality(e.target.value)}
                    placeholder="Ví dụ: Điềm tĩnh, cà khịa, sắc sảo"
                    className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 focus:border-[#c8a96e] px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="waifu-ev-chance" className="text-xs font-medium text-slate-300">
                    Tỉ lệ sự kiện giữa ván (%)
                  </label>
                  <input
                    id="waifu-ev-chance"
                    type="number"
                    min={0}
                    max={100}
                    value={eventChance}
                    onChange={(e) => setEventChance(Math.max(0, Math.min(100, Number(e.target.value))))}
                    className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 focus:border-[#c8a96e] px-3 py-2 text-sm font-mono text-[#c8a96e] tabular-nums outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="waifu-ev-cd" className="text-xs font-medium text-slate-300">
                    Thời gian hồi sự kiện (lượt)
                  </label>
                  <input
                    id="waifu-ev-cd"
                    type="number"
                    min={1}
                    max={12}
                    value={eventCooldown}
                    onChange={(e) => setEventCooldown(Math.max(1, Math.min(12, Number(e.target.value))))}
                    className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 focus:border-[#c8a96e] px-3 py-2 text-sm font-mono text-[#c8a96e] tabular-nums outline-none"
                  />
                </div>
              </div>

              {/* Optional End-Game CG Banner Uploads */}
              <div className="pt-2 border-t border-[#ebe4d6]/12 space-y-2.5">
                <p className="text-xs font-semibold text-[#c8a96e]">
                  Ảnh CG sự kiện cuối ván (tùy chọn · hỗ trợ GIF)
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {cgSlots.map(({ key, label, refObj }) => {
                    const preview = resolvePreview(cgImages[key]);
                    return (
                      <div
                        key={key}
                        className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-2 flex flex-col gap-1.5"
                      >
                        <div className="aspect-[16/9] rounded-[6px] overflow-hidden bg-white/[0.04] flex items-center justify-center">
                          {preview ? (
                            <img
                              src={preview}
                              alt={label}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-[10px] text-[#9a958b]">Chưa gắn</span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-300 truncate">{label}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => refObj.current?.click()}
                            className="flex-1 py-1 px-2 rounded-md bg-white/[0.08] hover:bg-[#c8a96e]/40 text-[10px] text-white cursor-pointer"
                          >
                            Chọn
                          </button>
                          {cgImages[key] && (
                            <button
                              type="button"
                              aria-label={`Xóa ${label}`}
                              onClick={() => setCgImages((prev) => ({ ...prev, [key]: undefined }))}
                              className="p-1 rounded-md text-[#9a958b] hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <input
                          ref={refObj}
                          type="file"
                          accept={ACCEPTED_MEDIA}
                          onChange={(e) => handleCgUpload(key, e)}
                          className="sr-only"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="waifu-desc" className="text-xs font-medium text-slate-300">
                  Mô tả ngắn
                </label>
                <textarea
                  id="waifu-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Giới thiệu phong cách chơi cờ và tính cách nhân vật..."
                  className="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 focus:border-[#c8a96e] px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              {/* Affection Reset (2-step) & Lock Route (existing characters only) */}
              {!isNew && initialWaifu && (onResetAffection || onSetLockedRoute) && (
                <div className="rounded-[6px] bg-[#111317] border border-pink-400/20 p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-pink-200">
                      <Heart className="w-3.5 h-3.5 text-pink-400" />
                      <span>Quản lý tình cảm & Khóa tuyến</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#c8a96e] tabular-nums">
                      Hiện tại: {progress?.affection ?? 0} điểm
                    </span>
                  </div>

                  {isThinking && (
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-[6px] px-2.5 py-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>AI đang suy nghĩ — vui lòng chờ hoặc bấm Hủy AI trước khi reset tình cảm.</span>
                    </div>
                  )}

                  {onSetLockedRoute && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <Lock className="w-3.5 h-3.5 text-[#c8a96e]" />
                        Khóa mốc quan hệ (Lock Route):
                      </span>
                      <select
                        value={progress?.lockedRouteLevel ?? ''}
                        onChange={(e) => {
                          const v = e.target.value;
                          onSetLockedRoute(initialWaifu.id, v === '' ? null : Number(v));
                        }}
                        aria-label="Khóa tuyến quan hệ"
                        className="rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/18 px-2.5 py-1.5 text-xs text-white outline-none"
                      >
                        <option value="">Không khóa (tự động thăng cấp)</option>
                        <option value="1">Khóa ở Mốc 1</option>
                        <option value="2">Khóa ở Mốc 2</option>
                        <option value="3">Khóa ở Mốc 3</option>
                        <option value="4">Khóa ở Mốc 4</option>
                        <option value="5">Khóa ở Mốc 5</option>
                      </select>
                    </div>
                  )}

                  {onResetAffection && (
                    <div className="space-y-2 pt-2 border-t border-[#ebe4d6]/12">
                      <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={clearLogsOnReset}
                          onChange={(e) => setClearLogsOnReset(e.target.checked)}
                          className="accent-rose-500"
                        />
                        Xóa luôn cờ mở khóa sự kiện & nhật ký sự kiện cũ
                      </label>

                      {resetStep === 0 ? (
                        <button
                          type="button"
                          disabled={isThinking}
                          onClick={() => {
                            setResetNotice(null);
                            setResetStep(1);
                          }}
                          className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-[6px] bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-40 border border-rose-400/30 text-rose-200 text-xs font-medium cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset tình cảm
                        </button>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] text-rose-200">
                            Chắc chắn đưa điểm thân mật về 0?
                          </span>
                          <button
                            type="button"
                            disabled={isThinking}
                            onClick={() => {
                              onResetAffection(initialWaifu.id, clearLogsOnReset);
                              setResetStep(0);
                              setResetNotice(
                                clearLogsOnReset
                                  ? 'Đã reset điểm thân mật về 0, xóa cờ mở khóa và nhật ký cũ.'
                                  : 'Đã reset điểm thân mật về 0 (giữ nguyên nhật ký).'
                              );
                            }}
                            className="py-1 px-3 rounded-[6px] bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white text-xs font-medium cursor-pointer"
                          >
                            Xác nhận Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => setResetStep(0)}
                            className="py-1 px-2.5 rounded-[6px] bg-white/10 hover:bg-white/15 text-slate-200 text-xs cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      )}
                      {resetNotice && (
                        <p className="text-[11px] text-emerald-300">{resetNotice}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-[#ebe4d6]/12 space-y-3">
                <p className="text-xs font-semibold text-[#c8a96e]">
                  Ngân hàng câu thoại cơ bản (mỗi dòng 1 câu)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DIALOGUE_FIELDS.map((field) => (
                    <div key={field.key} className="flex flex-col gap-1">
                      <label
                        htmlFor={`dlg-${field.key}`}
                        className="text-[11px] text-slate-300 font-medium"
                      >
                        {field.label}
                      </label>
                      <textarea
                        id={`dlg-${field.key}`}
                        rows={2}
                        value={dialogueTexts[field.key]}
                        onChange={(e) =>
                          setDialogueTexts((prev) => ({
                            ...prev,
                            [field.key]: e.target.value
                          }))
                        }
                        placeholder={field.placeholder}
                        className="rounded-[6px] bg-[#111317] border border-white/12 focus:border-[#c8a96e] px-3 py-2 text-xs text-slate-100 leading-relaxed outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-[#ebe4d6]/14 bg-[#171a20]">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-4 rounded-[6px] bg-white/[0.05] hover:bg-white/[0.1] border border-[#ebe4d6]/14 text-sm text-slate-200 transition-colors cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="py-2 px-5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-sm font-medium transition-colors cursor-pointer"
          >
            {isNew ? 'Lưu & Thêm đối thủ' : 'Lưu thay đổi'}
          </button>
        </div>
      </form>
    </div>
  );
}
