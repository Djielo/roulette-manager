import { FC, useState } from 'react'
import { useRouletteStore } from '../../store/useRouletteStore'
import NumberField from '../shared/NumberField'

interface MethodConfigProps {
  methodId: string
  onClose: () => void
  onNavigate: (methodId: string) => void // Passe à une autre méthode cochée
}

const MethodConfig: FC<MethodConfigProps> = ({ methodId, onClose, onNavigate }) => {
  const { updateMethodConfig, getMethodConfig, methods, pendingMethods } = useRouletteStore()
  const [betUnit, setBetUnit] = useState(getMethodConfig(methodId).betUnit)

  // Chevrons : uniquement entre les méthodes cochées
  const index = pendingMethods.indexOf(methodId)
  const canNavigate = index !== -1 && pendingMethods.length > 1

  const save = () => updateMethodConfig(methodId, { betUnit })

  const renderChevron = (direction: 1 | -1) => {
    const target = pendingMethods[index + direction]
    return (
      <button
        type="button"
        disabled={!target || betUnit <= 0}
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
      <div className="bg-roulette-navy border-2 border-roulette-gold/30 p-6 rounded-lg w-96 max-w-[calc(100vw-2rem)]">
        <div className="flex items-center justify-between mb-4">
          {canNavigate && renderChevron(-1)}
          <div className={canNavigate ? 'text-center' : ''}>
            <h3 className="text-xl text-roulette-gold">
              Configuration : {methods.find((m) => m.id === methodId)?.name}
            </h3>
            {canNavigate && (
              <div className="text-white/70 text-sm">
                Méthode {index + 1} sur {pendingMethods.length}
              </div>
            )}
          </div>
          {canNavigate && renderChevron(1)}
        </div>

        <div className="mb-4">
          <label className="block text-roulette-gold/80 text-sm mb-2">
            Mise de base (€)
          </label>
          <NumberField
            decimal
            step={0.1}
            min={0.1}
            value={betUnit}
            onChange={setBetUnit}
            className="bg-roulette-roi text-white p-2 rounded w-full"
          />
        </div>

        <div className="flex justify-end gap-4">
          <button
            onClick={() => {
              save()
              onClose()
            }}
            disabled={betUnit <= 0}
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
