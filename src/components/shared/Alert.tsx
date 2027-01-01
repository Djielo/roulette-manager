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
      className={`${color} border-2 text-white p-4 large:px-3 large:py-1.5 large:text-sm rounded-lg mb-2 shadow-xl font-bold flex justify-between gap-4`}
    >
      <span>{text}</span>
      <button onClick={onClose} aria-label="Fermer le message">
        ✕
      </button>
    </div>
  );

  return (
    <div className="fixed top-14 right-4 large:top-2 large:right-16 z-[9999] w-96 large:w-auto max-w-[calc(100vw-2rem)] large:max-w-[calc(100vw-32rem)]">
      {validationErrors.map((error) =>
        renderMessage(error, "bg-red-900 border-red-500", clearValidationErrors)
      )}
      {notice &&
        renderMessage(
          notice,
          "bg-roulette-roi border-roulette-gold",
          clearNotice
        )}
    </div>
  );
};

export default Alert;
