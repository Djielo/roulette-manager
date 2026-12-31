import { useEffect, useState } from "react";
import { useAppManagerStore } from "../store/useAppManagerStore";
import { getWaitSeconds, useSettingsStore } from "../store/useSettingsStore";

// Secondes restantes avant la prochaine session, mises à jour chaque seconde
export const useWaitSeconds = (): number => {
  const endTime = useAppManagerStore(
    (state) => state.session.lastSessionEndTime
  );
  useSettingsStore((state) => state.waitMinutes); // Suit le réglage de l'attente
  const [, refresh] = useState(0);
  const seconds = getWaitSeconds(endTime);
  const isWaiting = seconds > 0;

  useEffect(() => {
    if (!isWaiting) return;
    const timer = setInterval(() => refresh((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [isWaiting]);

  return seconds;
};
