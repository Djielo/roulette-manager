import { FC, ReactNode } from "react";

interface ConfirmModalProps {
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  cancelLabel?: string;
  isAlert?: boolean; // Fenêtre rouge qui attire l'œil
  onClose: () => void;
  children: ReactNode;
}

// Demande une confirmation avant une action
const ConfirmModal: FC<ConfirmModalProps> = ({
  title,
  confirmLabel,
  onConfirm,
  cancelLabel = "Annuler",
  isAlert = false,
  onClose,
  children,
}) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div
      className={`relative p-6 rounded-lg w-[28rem] max-w-[95vw] border-2 ${
        isAlert
          ? "bg-red-700 border-red-400"
          : "bg-roulette-navy border-roulette-gold/30"
      }`}
    >
      {isAlert && (
        // Bord jaune qui clignote doucement
        <div className="absolute -inset-2 rounded-xl border-[6px] border-yellow-400 shadow-[0_0_40px_10px_rgba(239,68,68,0.9)] animate-pulse pointer-events-none" />
      )}
      <h3
        className={`mb-4 ${
          isAlert
            ? "text-2xl font-bold uppercase text-center text-yellow-300"
            : "text-xl text-roulette-gold"
        }`}
      >
        {isAlert && <span className="block text-5xl mb-1">⚠️</span>}
        {title}
      </h3>
      <div
        className={`text-white space-y-3 mb-6 ${isAlert ? "text-base" : "text-sm"}`}
      >
        {children}
      </div>
      <div className="flex justify-end gap-4">
        <button
          onClick={onConfirm}
          className={`bg-roulette-green text-white px-4 py-2 rounded ${
            isAlert ? "border-2 border-white font-bold" : ""
          }`}
        >
          {confirmLabel}
        </button>
        <button
          onClick={onClose}
          className={`bg-roulette-red text-white px-4 py-2 rounded ${
            isAlert ? "border-2 border-white font-bold" : ""
          }`}
        >
          {cancelLabel}
        </button>
      </div>
    </div>
  </div>
);

export default ConfirmModal;
