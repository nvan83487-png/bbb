import { AlertTriangle, Undo2, X } from 'lucide-react';

interface ConfirmUndoModalProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmUndoModal({
  message,
  onConfirm,
  onCancel
}: ConfirmUndoModalProps) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/72 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Xác nhận đi lại nước cờ"
    >
      <div className="modal-animate relative w-full max-w-sm rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 p-5  space-y-4">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Đóng hộp thoại xác nhận"
          className="absolute top-3 right-3 p-1.5 rounded-[6px] text-[#9a958b] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div className="p-2 rounded-[6px] bg-amber-500/12 border border-amber-400/25 shrink-0">
            <AlertTriangle className="w-4 h-4 text-amber-300" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#ede8de]">
              Xác nhận đi lại (Undo)
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">{message}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="py-2 px-3.5 rounded-[6px] bg-white/[0.06] hover:bg-white/[0.12] border border-[#ebe4d6]/14 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            Giữ nguyên
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="ed-btn-primary py-2 px-4"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Hoàn tác
          </button>
        </div>
      </div>
    </div>
  );
}
