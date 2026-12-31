import { FC, FormEvent, ReactNode, useState } from "react";
import { useWaitSeconds } from "../../hooks/useWaitSeconds";
import { SETUP_STEPS } from "../../store/useAppManagerStore";
import { useRouletteStore } from "../../store/useRouletteStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import { loadSetup } from "../../utils/savedSetup";
import CyclicMode from "../modal/CyclicMode";
import MethodsList from "../modal/MethodsList";
import NumberField from "../shared/NumberField";
import WaitCountdown from "../shared/WaitCountdown";

const TITLES: Record<number, string> = {
  [SETUP_STEPS.capital]: "Gestion du capital et de la sécurité",
  [SETUP_STEPS.session]: "Gestion de la session",
  [SETUP_STEPS.settings]: "Paramètres",
  [SETUP_STEPS.ready]: "Tout est prêt",
};

const Field: FC<{ label: string; children: ReactNode }> = ({
  label,
  children,
}) => (
  <label className="flex flex-col justify-end text-roulette-gold/80 text-sm">
    <span className="mb-2">{label}</span>
    {children}
  </label>
);

const inputStyle = "bg-roulette-roi text-white text-base p-2 rounded w-full";
const formatNumber = (value: number) => String(value).replace(".", ",");

// Préparation de la session, bloc par bloc, jusqu'au bouton Démarrer
const SetupModal: FC<{ onConfigure: (id: string) => void }> = ({
  onConfigure,
}) => {
  const store = useRouletteStore();
  const { waitMinutes, setWaitMinutes } = useSettingsStore();
  const waitSeconds = useWaitSeconds();
  const [edited, setEdited] = useState(false); // Bloc affiché modifié
  const { setupStep: step } = store;

  if (step === null) return null;

  const selected = store
    .getSortedMethods()
    .filter((m) => store.pendingMethods.includes(m.id));

  const errors = store
    .getStartErrors()
    .filter((error) => error.step === step)
    .map((error) => error.message);

  const isReady = step === SETUP_STEPS.ready;
  const canStart = isReady && waitSeconds === 0;
  const canSkip = loadSetup() !== null && !edited && errors.length === 0;

  const goTo = (nextStep: number | null) => {
    setEdited(false);
    store.setSetupStep(nextStep);
  };

  // Signale le bloc comme modifié, puis enregistre la valeur
  const edit = (save: (value: number) => void) => (value: number) => {
    setEdited(true);
    save(value);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (errors.length > 0) return;
    if (isReady) store.togglePlay();
    else goTo(step + 1);
  };

  const summary = [
    ["Capital", `${formatNumber(store.capital.current)}€`],
    ["Temps d'une session", `${store.timer.duration} min`],
    ["Perte max", `${formatNumber(store.limits.maxLoss)}%`],
    ["Objectif gain", `${formatNumber(store.limits.targetProfit)}%`],
    ...selected.map((m) => [
      m.name,
      m.ready ? `mise ${formatNumber(store.getMethodConfig(m.id).betUnit)}€` : "bientôt disponible",
    ]),
    ["Mode cyclique", store.cyclicMode ? "oui" : "non"],
    ["Attente entre deux sessions", `${waitMinutes} min`],
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <form
        onSubmit={handleSubmit}
        onChange={() => setEdited(true)}
        className="bg-roulette-navy border-2 border-roulette-gold/30 p-6 rounded-lg w-[36rem] max-w-[95vw] max-h-[95vh] overflow-y-auto"
      >
        <div className="flex justify-between items-start gap-4 mb-4">
          <h3 className="text-xl text-roulette-gold">{TITLES[step]}</h3>
          <button
            type="button"
            onClick={() => goTo(null)}
            aria-label="Fermer la préparation"
            title="Fermer"
            className="text-white/70 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="flex gap-1 mb-6">
          {Object.values(SETUP_STEPS).map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded ${
                s <= step ? "bg-roulette-gold" : "bg-roulette-gold/20"
              }`}
            />
          ))}
        </div>

        <div className="mb-6">
          {step === SETUP_STEPS.capital && (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Capital initial (€)">
                <NumberField
                  decimal
                  value={store.capital.current}
                  min={30}
                  onChange={edit((value) => store.setCapital("initial", value))}
                  className={inputStyle}
                />
              </Field>
              <Field label="Temps d'une session (min)">
                <NumberField
                  value={store.timer.duration}
                  onChange={edit(store.setTimer)}
                  className={inputStyle}
                />
              </Field>
              <Field label="Perte max (%)">
                <NumberField
                  decimal
                  value={store.limits.maxLoss}
                  onChange={edit(store.setMaxLoss)}
                  className={inputStyle}
                />
              </Field>
              <Field label="Objectif gain (%)">
                <NumberField
                  decimal
                  value={store.limits.targetProfit}
                  onChange={edit(store.setTargetProfit)}
                  className={inputStyle}
                />
              </Field>
            </div>
          )}

          {step === SETUP_STEPS.session && (
            <>
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-white/70">
                  Cochez les méthodes, puis réglez-les avec ⚙️
                </span>
                <CyclicMode />
              </div>
              <MethodsList onConfigure={onConfigure} />
            </>
          )}

          {step === SETUP_STEPS.settings && (
            <Field label="Attente entre deux sessions (min), 0 = pas d'attente">
              <NumberField
                min={0}
                value={waitMinutes}
                onChange={edit(setWaitMinutes)}
                className={inputStyle}
              />
            </Field>
          )}

          {isReady && (
            <dl className="text-white text-sm">
              {summary.map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 py-1 border-b border-roulette-gold/20"
                >
                  <dt className="text-roulette-gold/80">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {isReady && waitSeconds > 0 && (
            <div className="mt-4">
              <WaitCountdown />
            </div>
          )}

          {errors.map((error) => (
            <p key={error} className="text-red-400 text-sm mt-4">
              {error}
            </p>
          ))}
        </div>

        <div className="flex justify-between gap-2">
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className={`bg-gray-700 text-white px-4 py-2 rounded ${
              step === SETUP_STEPS.capital ? "invisible" : ""
            }`}
          >
            Précédent
          </button>
          <div className="flex gap-2">
            {!isReady && (
              <button
                type="submit"
                disabled={errors.length > 0}
                className="bg-roulette-navy text-white px-4 py-2 rounded border border-roulette-gold/50 hover:border-roulette-gold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {canSkip ? "Passer" : "Suivant"}
              </button>
            )}
            {/* S'allume une fois tous les blocs validés ou passés */}
            <button
              type={isReady ? "submit" : "button"}
              disabled={!canStart}
              className={`text-white px-4 py-2 rounded border ${
                canStart
                  ? "bg-green-600 hover:bg-green-500 border-roulette-gold font-bold"
                  : "bg-roulette-green border-roulette-gold/30 opacity-40 cursor-not-allowed"
              }`}
            >
              Démarrer
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SetupModal;
