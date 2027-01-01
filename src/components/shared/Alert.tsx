// src/components/shared/Alert.tsx
import { FC, useEffect } from "react";
import { useRouletteStore } from "../../store/useRouletteStore";

const Alert: FC = () => {
  const {
    validationErrors,
    clearValidationErrors,
    notice,
    clearNotice,
    isPlaying,
  } = useRouletteStore();

  // Les erreurs disparaissent seules après 6 secondes
  useEffect(() => {
    if (validationErrors.length === 0) return;
    const timer = setTimeout(clearValidationErrors, 6000);
    return () => clearTimeout(timer);
  }, [validationErrors, clearValidationErrors]);

  // Le message de fin de session disparaît seul après 30 secondes
  useEffect(() => {
    if (!notice || isPlaying) return;
    const timer = setTimeout(clearNotice, 30000);
    return () => clearTimeout(timer);
  }, [notice, isPlaying, clearNotice]);

  if (validationErrors.length === 0 && !notice) return null;

  const renderMessage = (text: string, color: string, onClose: () => void) => (
    <div
      key={text}
      className={`relative pointer-events-auto ${color} p-5 rounded-lg text-lg sm:text-xl font-bold flex items-center justify-between gap-5`}
    >
      {/* Bord qui clignote doucement */}
      <div className="absolute -inset-2 rounded-xl border-[6px] border-current shadow-[0_0_40px_10px_rgba(250,204,21,0.7)] animate-pulse pointer-events-none" />
      <span>{text}</span>
      <button
        onClick={onClose}
        aria-label="Fermer le message"
        className="text-2xl leading-none px-2 py-1"
      >
        ✕
      </button>
    </div>
  );

  // Au milieu de l'écran ; autour du message, la page reste cliquable
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-6 pointer-events-none">
      <div className="flex flex-col gap-6 max-w-xl">
        {validationErrors.map((error) =>
          renderMessage(error, "bg-red-700 text-white", clearValidationErrors)
        )}
        {notice &&
          renderMessage(notice, "bg-yellow-400 text-black", clearNotice)}
      </div>
    </div>
  );
};

export default Alert;
