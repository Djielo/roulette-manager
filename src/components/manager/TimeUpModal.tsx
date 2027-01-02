import { FC, useState } from "react";
import { useAppManagerStore } from "../../store/useAppManagerStore";
import {
  formatDuration,
  formatEuros,
  formatPercent,
} from "../../utils/rouletteUtils";
import ConfirmModal from "../shared/ConfirmModal";

// Temps écoulé sans avoir atteint l'objectif ni la perte max, ou casino qui a
// l'air fermé au gain
const TimeUpModal: FC = () => {
  const {
    capital,
    limits,
    timeUpOpen,
    overtimeRemaining,
    continueSession,
    stopSession,
  } = useAppManagerStore();
  const [mute, setMute] = useState(false);
  const isWarning = timeUpOpen === "warning";
  const isClosed = timeUpOpen === "closed";
  const title = isClosed
    ? "Le casino a l'air fermé au gain"
    : isWarning
    ? "La session se termine bientôt"
    : "Le temps est écoulé";

  const amount = Number(capital.evolution.amount.toFixed(2));
  const euros = formatEuros(Math.abs(amount));
  const [result, limit, advice] =
    amount > 0
      ? [
          `Vous êtes en gain de ${euros}`,
          `mais votre objectif de ${formatPercent(
            limits.targetProfit
          )} n'est pas atteint`,
          "Voulez-vous arrêter maintenant pour garder vos gains ?",
        ]
      : amount < 0
      ? [
          `Vous êtes en perte de ${euros}`,
          `mais votre perte max de ${formatPercent(
            limits.maxLoss
          )} n'est pas atteinte`,
          "Une petite perte vaut parfois mieux qu'une grosse. Voulez-vous arrêter maintenant ?",
        ]
      : [
          "Vous n'êtes ni en gain ni en perte",
          "",
          "Voulez-vous arrêter maintenant ?",
        ];

  return (
    <ConfirmModal
      title={title}
      confirmLabel="Continuer à jouer"
      onConfirm={() => continueSession(mute)}
      cancelLabel="Arrêter la session"
      onClose={() => stopSession("user")}
    >
      <p>
        {result}
        {!isWarning && limit && `, ${limit}`}.
      </p>
      <p>
        {isClosed
          ? "Il vaut parfois mieux sortir et revenir plus tard. Aucune mise n'est posée pour l'instant."
          : `La session s'arrêtera toute seule dans ${formatDuration(
              overtimeRemaining
            )}.`}
      </p>
      <p className="font-bold">
        {isWarning ? advice : "Voulez-vous continuer à jouer ?"}
      </p>
      {!isWarning && (
        <label className="flex items-center gap-2 text-white/70">
          <input
            type="checkbox"
            checked={mute}
            onChange={(e) => setMute(e.target.checked)}
          />
          Ne plus afficher cette fenêtre pour cette session
        </label>
      )}
    </ConfirmModal>
  );
};

export default TimeUpModal;
