import { formatEvalDisplay, getEvalBarPercent } from '../utils/chessAi';

interface EvalBarProps {
  evalWhiteCp: number;
  orientation: 'vertical' | 'horizontal';
  flipped?: boolean;
}

export function EvalBar({ evalWhiteCp, orientation, flipped = false }: EvalBarProps) {
  const whitePct = getEvalBarPercent(evalWhiteCp);
  const label = formatEvalDisplay(evalWhiteCp);
  const whiteWinning = evalWhiteCp >= 0;

  if (orientation === 'horizontal') {
    return (
      <div
        className="flex items-center gap-2.5 w-full"
        aria-label={`Đánh giá thế trận ${label}`}
      >
        <div className="relative flex-1 h-2 rounded-[3px] bg-[#171a20] overflow-hidden border border-[#ebe4d6]/14">
          <div
            className="h-full bg-[#ede8de] transition-all duration-300 ease-out"
            style={{ width: `${whitePct}%` }}
          />
        </div>
        <span className="font-mono text-xs font-medium tabular-nums text-[#c8a96e] w-11 text-right shrink-0">
          {label}
        </span>
      </div>
    );
  }

  const topIsWhite = flipped;
  const whiteHeight = `${whitePct}%`;

  return (
    <div
      className="relative w-6 shrink-0 rounded-[4px] overflow-hidden bg-[#171a20] border border-[#ebe4d6]/14 flex flex-col justify-end select-none"
      aria-label={`Đánh giá thế trận ${label}`}
      title={`Đánh giá bàn cờ: ${label} (Dương = Trắng ưu thế, Âm = Đen ưu thế)`}
    >
      <div
        className={`w-full bg-[#ede8de] transition-all duration-300 ease-out ${
          topIsWhite ? 'absolute top-0 left-0 right-0' : 'absolute bottom-0 left-0 right-0'
        }`}
        style={{ height: whiteHeight }}
      />
      <span
        className={`relative z-10 w-full text-center font-mono text-[9.5px] font-semibold tabular-nums py-2 ${
          whiteWinning
            ? topIsWhite
              ? 'mb-auto text-[#111317]'
              : 'mt-auto text-[#111317]'
            : topIsWhite
              ? 'mt-auto text-[#ede8de]'
              : 'mb-auto text-[#ede8de]'
        }`}
      >
        {label}
      </span>
    </div>
  );
}
