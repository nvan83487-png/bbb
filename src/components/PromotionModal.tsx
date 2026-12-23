import type { PieceCode, PieceColor, PiecePresetId, PieceSymbol } from '../types/chess';
import { ChessPieceSvg, PIECE_LABELS_VI } from './ChessPieces';

interface PromotionModalProps {
  color: PieceColor;
  piecePreset?: PiecePresetId;
  customPieces?: Partial<Record<PieceCode, string>>;
  onSelect: (piece: Exclude<PieceSymbol, 'k' | 'p'>) => void;
  onCancel: () => void;
}

const PROMO_PIECES: Array<Exclude<PieceSymbol, 'k' | 'p'>> = ['q', 'r', 'b', 'n'];

export function PromotionModal({
  color,
  piecePreset,
  customPieces,
  onSelect,
  onCancel
}: PromotionModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Chọn quân phong cấp"
    >
      <div className="modal-animate w-full max-w-sm rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 p-6 ">
        <h3 className="font-display text-xl font-bold text-center text-[#ede8de]">
          Phong cấp quân Tốt
        </h3>
        <p className="text-xs text-[#9a958b] text-center mt-1 mb-5">
          Chọn quân cờ bạn muốn nâng cấp
        </p>

        <div className="grid grid-cols-4 gap-2.5">
          {PROMO_PIECES.map((piece) => (
            <button
              key={piece}
              type="button"
              onClick={() => onSelect(piece)}
              className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-[6px] bg-[#111317] hover:bg-[#1d2128] border border-[#ebe4d6]/14 hover:border-[#c8a96e] transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-[#c8a96e]"
              aria-label={`Phong cấp thành ${PIECE_LABELS_VI[piece]}`}
            >
              <span className="w-11 h-11 inline-flex">
                <ChessPieceSvg
                  color={color}
                  type={piece}
                  piecePreset={piecePreset}
                  customPieces={customPieces}
                />
              </span>
              <span className="text-xs font-medium text-slate-200">
                {PIECE_LABELS_VI[piece]}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-4 w-full py-2 text-xs font-medium text-[#9a958b] hover:text-white transition-colors cursor-pointer"
        >
          Hủy bỏ
        </button>
      </div>
    </div>
  );
}
