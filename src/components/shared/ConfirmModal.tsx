import { FC, ReactNode } from "react";

interface ConfirmModalProps {
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}

// Demande une confirmation avant une action
const ConfirmModal: FC<ConfirmModalProps> = ({
  title,
  confirmLabel,
  onConfirm,
  onClose,
  children,
}) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-roulette-navy border-2 border-roulette-gold/30 p-6 rounded-lg w-[28rem] max-w-[95vw]">
      <h3 className="text-xl text-roulette-gold mb-4">{title}</h3>
      <div className="text-white text-sm space-y-3 mb-6">{children}</div>
      <div className="flex justify-end gap-4">
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="bg-roulette-green text-white px-4 py-2 rounded"
        >
          {confirmLabel}
        </button>
        <button
          onClick={onClose}
          className="bg-roulette-red text-white px-4 py-2 rounded"
        >
          Annuler
        </button>
      </div>
    </div>
  </div>
);

export default ConfirmModal;
