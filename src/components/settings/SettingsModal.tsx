import { FC, useState } from "react";
import { useSettingsStore } from "../../store/useSettingsStore";
import NumberField from "../shared/NumberField";

const SettingsModal: FC<{ onClose: () => void }> = ({ onClose }) => {
  const { waitMinutes, setWaitMinutes, messageSeconds, setMessageSeconds } =
    useSettingsStore();
  const [value, setValue] = useState(waitMinutes);
  const [seconds, setSeconds] = useState(messageSeconds);

  const handleSave = () => {
    setWaitMinutes(value);
    setMessageSeconds(seconds);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-roulette-navy border-2 border-roulette-gold/30 p-6 rounded-lg w-96 max-w-[calc(100vw-2rem)]">
        <h3 className="text-xl text-roulette-gold mb-4">Paramètres</h3>

        <div className="mb-4">
          <label className="block text-roulette-gold/80 text-sm mb-2">
            Attente entre deux sessions (min)
          </label>
          <NumberField
            value={value}
            onChange={setValue}
            min={0}
            className="bg-roulette-roi text-white p-2 rounded w-full"
          />
          <p className="text-white/70 text-sm mt-2">0 = pas d'attente</p>
        </div>

        <div className="mb-4">
          <label className="block text-roulette-gold/80 text-sm mb-2">
            Durée des messages d'information (secondes)
          </label>
          <NumberField
            value={seconds}
            onChange={setSeconds}
            className="bg-roulette-roi text-white p-2 rounded w-full"
          />
        </div>

        <div className="flex justify-end gap-4">
          <button
            onClick={handleSave}
            className="bg-roulette-green text-white px-4 py-2 rounded"
          >
            Sauvegarder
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
};

export default SettingsModal;
