import { ArrowLeftRight, Flame, Handshake, History, Heart, Lock, RotateCcw, Sparkles, Users, X } from 'lucide-react';
import type { GameResult, PieceColor, RematchMode, WaifuCharacter } from '../types/chess';
import { WaifuAvatar } from './WaifuAvatar';

interface GameOverModalProps {
  result: GameResult;
  waifu: WaifuCharacter;
  avatarUrl: string;
  cgImageUrl?: string;
  playerColor: PieceColor;
  reactionLine: string;
  onPlayAgain: () => void;
  onRematch?: (mode: RematchMode) => void;
  onOpenRoster: () => void;
  onOpenReview?: () => void;
  onClose: () => void;
}

export function GameOverModal({
  result,
  waifu,
  avatarUrl,
  cgImageUrl,
  playerColor,
  reactionLine,
  onPlayAgain,
  onRematch,
  onOpenRoster,
  onOpenReview,
  onClose
}: GameOverModalProps) {
  const playerWon = result.winner === playerColor;
  const isDraw = result.winner === null;

  const heading = playerWon
    ? 'Chiến thắng!'
    : isDraw
      ? 'Hòa cờ'
      : 'Bạn đã thua';

  const headingColor = playerWon
    ? 'text-emerald-300'
    : isDraw
      ? 'text-[#c8a96e]'
      : 'text-rose-300';

  const bannerGradient = playerWon
    ? 'from-[#1f2c24] via-[#171a20] to-[#111317]'
    : isDraw
      ? 'from-[#282218] via-[#171a20] to-[#111317]'
      : 'from-[#2d1b1d] via-[#171a20] to-[#111317]';

  const avatarEmotion = playerWon ? 'defeat' : isDraw ? 'neutral' : 'victory';
  const latestMilestone =
    result.unlockedMilestones && result.unlockedMilestones.length > 0
      ? result.unlockedMilestones[result.unlockedMilestones.length - 1]
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Kết quả ván đấu"
    >
      <div className="modal-animate relative w-full max-w-lg max-h-[92vh] overflow-y-auto custom-scroll rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 ">
        {/* Emotional Banner / Optional Custom CG */}
        <div
          className={`relative w-full h-44 sm:h-48 overflow-hidden bg-gradient-to-br ${bannerGradient} flex items-end p-5`}
        >
          {cgImageUrl && (
            <img
              src={cgImageUrl}
              alt={result.endEventTitle || `CG ${waifu.name}`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#171a20] via-[#171a20]/55 to-black/20"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại kết quả"
            className="absolute top-3.5 right-3.5 z-10 p-2 rounded-[6px] bg-black/40 text-slate-200 hover:text-white hover:bg-black/65 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-10 flex items-end gap-4 w-full">
            <WaifuAvatar
              src={avatarUrl}
              name={waifu.name}
              emotion={avatarEmotion}
              accentColor={waifu.accentColor}
              sizeClass="w-20 h-20 sm:w-22 sm:h-22"
              shape="rounded"
            />
            <div className="min-w-0 flex-1 text-left pb-0.5">
              <div className="text-[11px] font-medium text-[#c8a96e] flex items-center gap-1.5">
                {result.isNewEndEvent && <Sparkles className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">
                  {result.endEventTitle || waifu.name}
                </span>
              </div>
              <h2 className={`font-display text-2xl sm:text-3xl font-bold leading-tight ${headingColor}`}>
                {heading}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5 truncate">{result.reason}</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Special Event / Reaction Dialogue */}
          <div className="rounded-[6px] bg-[#111317]/85 border border-[#ebe4d6]/14 px-4 py-3 text-left space-y-1.5">
            <p className="text-sm leading-relaxed text-slate-100">
              “{result.endEventDialogue || reactionLine}”
            </p>
            {result.endEventDialogue && reactionLine && result.endEventDialogue !== reactionLine && (
              <p className="text-xs text-[#9a958b] italic">“{reactionLine}”</p>
            )}
          </div>

          {/* Affection Delta + Newly Unlocked Milestone + Fractured Notice */}
          <div className={`rounded-[6px] border px-4 py-3 space-y-2 ${
            result.fracturedBlockedAffection
              ? 'bg-rose-950/35 border-rose-400/35'
              : result.fracturedHealed
                ? 'bg-emerald-950/35 border-emerald-400/35'
                : 'bg-[#111317]/70 border-[#c8a96e]/25'
          }`}>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-pink-200">
                {result.fracturedBlockedAffection ? (
                  <Lock className="w-3.5 h-3.5 text-rose-300" />
                ) : (
                  <Heart className="w-3.5 h-3.5 text-pink-400" />
                )}
                Điểm thân mật với {waifu.name.split(' ')[0]}
              </span>
              <span className={`font-mono font-semibold tabular-nums ${
                result.fracturedBlockedAffection ? 'text-rose-300' : 'text-[#c8a96e]'
              }`}>
                {result.fracturedBlockedAffection
                  ? 'Tạm khóa (+0)'
                  : `+${result.affectionDelta ?? 0} điểm`}
                {result.difficultyLabel ? ` · ${result.difficultyLabel}` : ''}
              </span>
            </div>

            {result.fracturedHealed && (
              <div className="pt-1.5 border-t border-emerald-400/20 text-left text-xs text-emerald-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Ván thắng chuẩn xác (0 Blunder) đã hóa giải trạng thái rạn nứt! Quan hệ ấm trở lại.
                </span>
              </div>
            )}

            {result.fracturedBlockedAffection && (
              <div className="pt-1.5 border-t border-rose-400/20 text-left text-[11px] text-rose-200/90">
                {result.fracturedTriggeredLabel
                  ? `Quan hệ vừa rơi vào trạng thái “${result.fracturedTriggeredLabel}”. Hãy dỗ 2 câu thiện chí hoặc thắng sạch 0 blunder để gỡ khóa.`
                  : 'Đang ở nhánh quan hệ rạn nứt nên tạm khóa cộng thân mật. Dỗ 2 câu khen/năn nỉ hoặc thắng 0 blunder để gỡ.'}
              </div>
            )}

            {result.bluffSummary && result.bluffSummary.total > 0 && (
              <div className="pt-1.5 border-t border-[#ebe4d6]/14 text-left text-[11px] text-slate-300 flex items-center justify-between gap-2">
                <span>🎭 Tâm lý chiến trong ván:</span>
                <span className="font-mono text-[#c8a96e] tabular-nums">
                  {result.bluffSummary.genuineBluffs} bluff thật / {result.bluffSummary.truthful} nói thật
                </span>
              </div>
            )}

            {(result.activeClassBadge || result.classBonusNote) && (
              <div className="pt-1.5 border-t border-[#ebe4d6]/14 text-left text-[11px] text-[#9a958b] flex items-center justify-between gap-2">
                <span>Chức nghiệp: {result.activeClassBadge || '—'}</span>
                {result.classBonusNote && (
                  <span className="font-mono text-[#c8a96e] tabular-nums truncate">
                    {result.classBonusNote}
                  </span>
                )}
              </div>
            )}

            {latestMilestone && (
              <div className="pt-2 border-t border-[#ebe4d6]/14 text-left space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  Mở khóa mốc {latestMilestone.level}: {latestMilestone.name}
                </div>
                <p className="text-xs text-slate-300">{latestMilestone.description}</p>
                {latestMilestone.greeting && (
                  <p className="text-[11px] text-[#c8a96e] italic">
                    “{latestMilestone.greeting}”
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Match Stats */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-[6px] bg-[#111317]/60 border border-[#ebe4d6]/12 py-2.5 px-2">
              <div className="font-mono text-lg font-semibold text-white tabular-nums">
                {result.moveCount}
              </div>
              <div className="text-[11px] text-[#9a958b]">Số nước</div>
            </div>
            <div className="rounded-[6px] bg-[#111317]/60 border border-[#ebe4d6]/12 py-2.5 px-2">
              <div className="font-mono text-lg font-semibold text-[#c8a96e] tabular-nums">
                {result.playerCaptures}
              </div>
              <div className="text-[11px] text-[#9a958b]">Bạn ăn</div>
            </div>
            <div className="rounded-[6px] bg-[#111317]/60 border border-[#ebe4d6]/12 py-2.5 px-2">
              <div className="font-mono text-lg font-semibold text-slate-200 tabular-nums">
                {result.aiCaptures}
              </div>
              <div className="text-[11px] text-[#9a958b]">
                {waifu.name.split(' ')[0]} ăn
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2 pt-1">
            {onOpenReview && result.moveCount > 0 && (
              <button
                type="button"
                onClick={onOpenReview}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-[6px] bg-[#c8a96e]/18 hover:bg-[#c8a96e]/28 border border-[#c8a96e]/45 text-[#e5cfa0] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <History className="w-4 h-4" />
                Xem lại ván (Game Review)
              </button>
            )}

            {onRematch ? (
              <div className="space-y-1.5">
                <div className="text-[11px] text-[#9a958b] text-left px-0.5">
                  Tái đấu có duyên:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => onRematch('revenge')}
                    title="Giữ nguyên màu quân và đẩy nhịp hưng phấn 2 lượt"
                    className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-[6px] bg-rose-600/85 hover:bg-rose-500 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5 shrink-0" />
                    Trả thù ngay
                  </button>
                  <button
                    type="button"
                    onClick={() => onRematch('swap')}
                    title="Đổi bên Trắng ↔ Đen để kiểm chứng thực lực"
                    className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
                    Đổi vai kiểm chứng
                  </button>
                  <button
                    type="button"
                    onClick={() => onRematch('yield')}
                    title="Nhường đối thủ cầm Trắng đi trước để dò bài"
                    className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-[6px] bg-amber-500/20 hover:bg-amber-500/32 border border-amber-400/40 text-amber-100 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Handshake className="w-3.5 h-3.5 shrink-0" />
                    Nhường lượt dò bài
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={onPlayAgain}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Chơi lại
              </button>
            )}

            <button
              type="button"
              onClick={onOpenRoster}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-[6px] bg-white/[0.06] hover:bg-white/[0.12] border border-[#ebe4d6]/14 text-slate-100 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Users className="w-4 h-4" />
              Đổi đối thủ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
