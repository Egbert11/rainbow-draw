import { Eraser, X } from 'lucide-react';

interface ClearConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ClearConfirmModal({ open, onCancel, onConfirm }: ClearConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="clear-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
    >
      <div className="animate-bounce-in w-full max-w-sm rounded-3xl border-4 border-amber-300 bg-white p-6 text-center shadow-2xl">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
          <Eraser className="h-9 w-9" aria-hidden="true" />
        </div>
        <h2 id="clear-modal-title" className="text-2xl font-black text-slate-800">
          要擦掉重新画吗？
        </h2>
        <p className="mt-1.5 text-sm font-bold text-slate-500">
          画板上的画会变成空白哦（点撤销还能找回来）
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex min-h-[54px] cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 border-slate-300 border-b-slate-400 bg-slate-100 px-4 py-3 text-base font-black text-slate-700 transition active:translate-y-0.5 active:border-b-2"
          >
            <X className="h-5 w-5" aria-hidden="true" />
            <span>再想想</span>
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex min-h-[54px] cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 border-rose-500 border-b-rose-700 bg-rose-500 px-4 py-3 text-base font-black text-white shadow-sm transition active:translate-y-0.5 active:border-b-2"
          >
            <span>全部擦掉</span>
          </button>
        </div>
      </div>
    </div>
  );
}
