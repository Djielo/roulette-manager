import { FC, useState } from 'react'
import { useRouletteStore } from '../../store/useRouletteStore'
import { ClaptonGames, Martingale, NeuveineGames, OnebotGames, RiskLevel, RobyGap, RobyRecovery, YantraBets } from '../../types/methodsTypes'
import Field from '../shared/Field'
import NumberField from '../shared/NumberField'
import { formatEuros } from '../../utils/rouletteUtils'

const inputStyle = 'bg-roulette-roi text-white text-base p-2 rounded w-full'

// Mises sans tenir compte du gain voulu, pour les méthodes qui laissent le choix
const FIXED = {
  label: 'Toujours 1 pièce',
  text: 'On mise toujours 1 pièce sur chaque emplacement.',
}
const FILE_PROGRESSIONS: Record<string, { label: string; text: string }> = {
  onebot: {
    label: 'Celle du fichier',
    text: 'Numéros : toujours 1 pièce. Rouge, Impair, douzaine et colonne : +1 pièce sur ce qui gagne, retour à 1 une fois les pertes remboursées.',
  },
  clapton: FIXED,
  neuveine: FIXED,
  stratus: {
    label: 'Celle du fichier',
    text: 'On mise 1, 1, 2 puis 4 pièces sur chaque cheval, et on revient à 1 dès que ça gagne.',
  },
  mutual: FIXED,
}

interface MethodConfigProps {
  methodId: string
  onClose: () => void
  onNavigate: (methodId: string) => void // Passe à une autre méthode cochée
}

const MethodConfig: FC<MethodConfigProps> = ({ methodId, onClose, onNavigate }) => {
  const { updateMethodConfig, getMethodConfig, methods, pendingMethods } = useRouletteStore()
  const [config, setConfig] = useState(getMethodConfig(methodId))
  const edit = (changes: Partial<typeof config>) => setConfig({ ...config, ...changes })
  const isVideo = methodId === 'chevaux' && config.videoProgression
  const isValid =
    config.betUnit > 0 &&
    config.maxSixains > 0 &&
    config.yantraTours > 0 &&
    config.minGain > 0

  // Chevrons : uniquement entre les méthodes cochées
  const index = pendingMethods.indexOf(methodId)
  const canNavigate = index !== -1 && pendingMethods.length > 1

  const save = () => updateMethodConfig(methodId, config)

  const renderChevron = (direction: 1 | -1) => {
    const target = pendingMethods[index + direction]
    return (
      <button
        type="button"
        disabled={!target || !isValid}
        onClick={() => {
          save()
          onNavigate(target)
        }}
        aria-label={direction === 1 ? 'Méthode suivante' : 'Méthode précédente'}
        className="text-3xl leading-none px-2 text-roulette-gold hover:text-white disabled:opacity-20"
      >
        {direction === 1 ? '›' : '‹'}
      </button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
      <div className="bg-roulette-navy border-2 border-roulette-gold/30 p-6 rounded-lg w-96 max-w-[calc(100vw-2rem)] max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          {canNavigate && renderChevron(-1)}
          <div className={canNavigate ? 'text-center' : ''}>
            <h3 className="text-xl text-roulette-gold">
              Configuration :
              <br />
              {methods.find((m) => m.id === methodId)?.name}
            </h3>
            {canNavigate && (
              <div className="text-white/70 text-sm">
                Méthode {index + 1} sur {pendingMethods.length}
              </div>
            )}
          </div>
          {canNavigate && renderChevron(1)}
        </div>

        <div className="mb-4 space-y-4">
          <Field label="Mise de base">
            <NumberField
              euros
              step={0.1}
              min={0.1}
              value={config.betUnit}
              onChange={(betUnit) => edit({ betUnit })}
              className={inputStyle}
            />
          </Field>

          {/* Chasse et Yantra s'arrêtent après un nombre de tours fixe */}
          {!['chasse', 'yantra'].includes(methodId) && (
            <Field
              label={`Gain minimum par partie, en pièces (${formatEuros(
                config.minGain * config.betUnit
              )})`}
            >
              <NumberField
                value={config.minGain}
                onChange={(minGain) => edit({ minGain })}
                className={inputStyle}
              />
            </Field>
          )}

          {methodId === 'sdc' && (
            <Field label="Sixains joués en même temps (1 à 6)">
              <NumberField
                max={6}
                value={config.maxSixains}
                onChange={(maxSixains) => edit({ maxSixains })}
                className={inputStyle}
              />
            </Field>
          )}

          {methodId === 'roby' && (
            <>
              <Field label="Écart à atteindre pour jouer un numéro">
                <select
                  value={config.robyGap}
                  onChange={(e) => edit({ robyGap: e.target.value as RobyGap })}
                  className={inputStyle}
                >
                  <option value="mini">Mini</option>
                  <option value="moyen">Moyen</option>
                  <option value="maxi">Maxi</option>
                </select>
              </Field>
              <Field label="Pas sorti en 7 tours : douzaine et colonne">
                <select
                  value={config.robyRecovery}
                  onChange={(e) =>
                    edit({ robyRecovery: e.target.value as RobyRecovery })
                  }
                  className={inputStyle}
                >
                  <option value="profit">Jusqu'au bénéfice</option>
                  <option value="tours">7 tours maximum</option>
                  <option value="none">Ne pas les jouer</option>
                </select>
              </Field>
              <p className="text-white/70 text-sm">
                L'écart : les tours entre deux sorties d'un même numéro, dans la
                session.
                {config.robyRecovery !== 'none' &&
                  " Douzaine et colonne ont chacune leur mise : +1 pièce si elle perd, −1 si elle gagne."}
                {config.robyRecovery === 'profit' &&
                  " On continue jusqu'à rembourser les pertes du numéro : les mises peuvent devenir très grosses."}
              </p>
            </>
          )}

          {methodId === 'onebot' && (
            <>
              <Field label="Ce qu'on joue">
                <select
                  value={config.onebotGames}
                  onChange={(e) =>
                    edit({ onebotGames: e.target.value as OnebotGames })
                  }
                  className={inputStyle}
                >
                  <option value="both">Les deux jeux ensemble</option>
                  <option value="numbers">Le numéro et ses 4 voisins</option>
                  <option value="stakes">Rouge, Impair, douzaine 2, colonne 2</option>
                </select>
              </Field>
              {config.onebotGames !== 'stakes' && (
                <Field label="Numéro et voisins : durée de jeu">
                  <select
                    value={config.isOnebotToProfit ? 'profit' : 'tours'}
                    onChange={(e) =>
                      edit({ isOnebotToProfit: e.target.value === 'profit' })
                    }
                    className={inputStyle}
                  >
                    <option value="tours">7 tours maximum</option>
                    <option value="profit">Jusqu'au bénéfice</option>
                  </select>
                </Field>
              )}
            </>
          )}

          {methodId === 'clapton' && (
            <Field label="Ce qu'on joue">
              <select
                value={config.claptonGames}
                onChange={(e) =>
                  edit({ claptonGames: e.target.value as ClaptonGames })
                }
                className={inputStyle}
              >
                <option value="places">Carrés et chevaux</option>
                <option value="numbers">Numéros pleins</option>
                <option value="both">Tout ensemble</option>
              </select>
            </Field>
          )}

          {methodId === 'neuveine' && (
            <Field label="Ce qu'on joue">
              <select
                value={config.neuveineGames}
                onChange={(e) =>
                  edit({ neuveineGames: e.target.value as NeuveineGames })
                }
                className={inputStyle}
              >
                <option value="doubles">Doublons</option>
                <option value="transversales">Transversales</option>
                <option value="both">Les deux ensemble</option>
              </select>
            </Field>
          )}

          {methodId in FILE_PROGRESSIONS && (
            <>
              <Field label="Montée des mises">
                <select
                  value={config.isGainBased ? config.risk : 'file'}
                  onChange={({ target: { value } }) =>
                    edit(
                      value === 'file'
                        ? { isGainBased: false }
                        : { isGainBased: true, risk: value as RiskLevel }
                    )
                  }
                  className={inputStyle}
                >
                  <option value="bas">Selon le gain voulu, risque bas</option>
                  <option value="moyen">Selon le gain voulu, risque moyen</option>
                  <option value="haut">Selon le gain voulu, risque haut</option>
                  <option value="file">
                    {FILE_PROGRESSIONS[methodId].label}
                  </option>
                </select>
              </Field>
              <p className="text-white/70 text-sm">
                {config.isGainBased
                  ? "Les mises montent quand on s'éloigne du gain voulu, et baissent quand on s'en rapproche."
                  : FILE_PROGRESSIONS[methodId].text}
              </p>
            </>
          )}

          {methodId === 'suiveuse' && (
            <>
              <Field label="Montée des mises">
                <select
                  value={config.isGainBased ? 'gain' : 'file'}
                  onChange={(e) => edit({ isGainBased: e.target.value === 'gain' })}
                  className={inputStyle}
                >
                  <option value="file">Celle du fichier</option>
                  <option value="gain">Selon le gain minimum voulu</option>
                </select>
              </Field>
              <p className="text-white/70 text-sm">
                {config.isGainBased
                  ? "On mise juste assez pour que le prochain gain rembourse toutes les pertes de la partie et laisse au moins ce gain. Si rien ne sort pendant longtemps, les mises deviennent très grosses."
                  : "On mise 1 pièce sur chaque numéro, puis 2, puis 3… : une de plus à chaque tour perdu. Dès qu'un numéro joué sort, on revient à 1 pièce, même si les pertes ne sont pas toutes remboursées. La partie s'arrête au gain minimum."}
              </p>
            </>
          )}

          {methodId === 'yantra' && (
            <>
              <Field label="Mises">
                <select
                  value={config.yantraBets}
                  onChange={(e) => edit({ yantraBets: e.target.value as YantraBets })}
                  className={inputStyle}
                >
                  <option value="pleins">Pleins</option>
                  <option value="carres">Carrés</option>
                  <option value="both">Pleins et carrés</option>
                </select>
              </Field>
              <Field label="Grille">
                <select
                  value={config.yantraGrid}
                  onChange={(e) => edit({ yantraGrid: Number(e.target.value) })}
                  className={inputStyle}
                >
                  <option value={1}>Grille 1 : Tangentielle</option>
                  <option value={2}>Grille 2</option>
                  <option value={3}>Grille 3 : Yantra</option>
                </select>
              </Field>
              <Field label="Nombre de tours par partie, au maximum">
                <NumberField
                  value={config.yantraTours}
                  onChange={(yantraTours) => edit({ yantraTours })}
                  className={inputStyle}
                />
              </Field>
            </>
          )}

          {['sixains', 'chevaux'].includes(methodId) && (
            <>
              <Field label="Martingale">
                <select
                  value={isVideo ? 'video' : config.martingale}
                  onChange={({ target: { value } }) =>
                    edit(
                      value === 'video'
                        ? { videoProgression: true }
                        : { videoProgression: false, martingale: value as Martingale }
                    )
                  }
                  className={inputStyle}
                >
                  {methodId === 'chevaux' && (
                    <option value="video">Celle de la vidéo</option>
                  )}
                  <option value="progressive">Progressive</option>
                  <option value="classique">Classique</option>
                  <option value="dalembert">D'Alembert</option>
                </select>
              </Field>
              {!isVideo && (
                <Field label="Niveau de risque">
                  <select
                    value={config.risk}
                    onChange={(e) => edit({ risk: e.target.value as RiskLevel })}
                    className={inputStyle}
                  >
                    <option value="bas">Bas</option>
                    <option value="moyen">Moyen</option>
                    <option value="haut">Haut</option>
                  </select>
                </Field>
              )}
            </>
          )}
        </div>

        <div className="flex justify-end gap-4">
          <button
            onClick={() => {
              save()
              onClose()
            }}
            disabled={!isValid}
            className="bg-roulette-green text-white px-4 py-2 rounded disabled:opacity-50 disabled:cursor-not-allowed"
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
  )
}

export default MethodConfig
