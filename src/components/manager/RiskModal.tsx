import { FC } from "react";
import { useAppManagerStore } from "../../store/useAppManagerStore";
import { formatEuros, formatPercent } from "../../utils/rouletteUtils";
import ConfirmModal from "../shared/ConfirmModal";

// Les mises suivantes pourraient faire dépasser la perte max
const RiskModal: FC<{ stake: number }> = ({ stake }) => {
  const { capital, limits, acceptRisk, stopSession } = useAppManagerStore();
  const toPercent = (amount: number) =>
    formatPercent(Number(((amount / capital.initial) * 100).toFixed(1)));

  return (
    <ConfirmModal
      isAlert
      title="Attention, perte max"
      confirmLabel="Continuer à jouer"
      onConfirm={acceptRisk}
      cancelLabel="Arrêter la session"
      onClose={() => stopSession("user")}
    >
      <p>
        Si vous perdez les prochaines mises ({formatEuros(stake)}), vous serez à{" "}
        <span className="font-bold text-2xl text-yellow-300 whitespace-nowrap">
          {toPercent(capital.evolution.amount - stake)}
        </span>{" "}
        de votre capital initial de cette session.
      </p>
      <p>
        Votre perte max est de {formatPercent(limits.maxLoss)}. Pour l'instant,
        vous êtes à {toPercent(capital.evolution.amount)}.
      </p>
      <p className="font-bold">
        Nous vous conseillons d'arrêter la partie. Voulez-vous continuer ?
      </p>
    </ConfirmModal>
  );
};

export default RiskModal;
