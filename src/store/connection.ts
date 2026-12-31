import { useAppManagerStore } from "./useAppManagerStore";

// Internet coupé : la session se met en pause toute seule
window.addEventListener("offline", () => {
  const { isPlaying, pausedAt, pause } = useAppManagerStore.getState();
  if (!isPlaying || pausedAt) return;
  pause();
  if (!useAppManagerStore.getState().pausedAt) return; // Plus de pause disponible
  useAppManagerStore.setState({
    notice: "Internet est coupé : la session est en pause.",
  });
});

window.addEventListener("online", () => {
  if (!useAppManagerStore.getState().pausedAt) return;
  useAppManagerStore.setState({
    notice: "Internet est revenu. Quand vous êtes prêt, cliquez sur « Fin de la pause ».",
  });
});
