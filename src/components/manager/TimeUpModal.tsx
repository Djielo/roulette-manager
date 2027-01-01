import { FC, useState } from "react";
import { useAppManagerStore } from "../../store/useAppManagerStore";
import ConfirmModal from "../shared/ConfirmModal";
import { formatEuros, formatPercent } from "../../utils/rouletteUtils";

// Temps écoulé sans avoir atteint l'objectif ni la perte max
const TimeUpModal: FC = () => {
  const { capital, limits, continueSession, stopSession } =
    useAppManagerStore();
  const [mute, setMute] = useState(false);

  const amount = Number(capital.evolution.amount.toFixed(2));
  const euros = formatEuros(Math.abs(amount));
  const result =
    amount > 0
      ? `Vous êtes en gain de ${euros}, mais votre objectif de ${formatPercent(
          limits.targetProfit
        )} n'est pas atteint.`
      : amount < 0
      ? `Vous êtes en perte de ${euros}, mais votre perte max de ${formatPercent(
          limits.maxLoss
        )} n'est pas atteinte.`
      : "Vous n'êtes ni en gain ni en perte.";

  return (
    <ConfirmModal
      title="Le temps est écoulé"
      confirmLabel="Continuer à jouer"
      onConfirm={() => continueSession(mute)}
      cancelLabel="Arrêter la session"
      onClose={() => stopSession("user")}
    >
      <p>{result}</p>
      <p>Voulez-vous continuer à jouer ?</p>
      <label className="flex items-center gap-2 text-white/70">
        <input
          type="checkbox"
          checked={mute}
          onChange={(e) => setMute(e.target.checked)}
        />
        Ne plus afficher cette fenêtre pour cette session
      </label>
    </ConfirmModal>
  );
};

export default TimeUpModal;
