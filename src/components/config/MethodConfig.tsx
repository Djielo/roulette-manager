import { FC, useState } from 'react'
import { useRouletteStore } from '../../store/useRouletteStore'
import NumberField from '../shared/NumberField'

interface MethodConfigProps {
  methodId: string
  onClose: () => void
}

const MethodConfig: FC<MethodConfigProps> = ({ methodId, onClose }) => {
  const { updateMethodConfig, getMethodConfig, methods } = useRouletteStore()
  const [betUnit, setBetUnit] = useState(getMethodConfig(methodId).betUnit)

  const handleSave = () => {
    updateMethodConfig(methodId, { betUnit })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
      <div className="bg-roulette-navy border-2 border-roulette-gold/30 p-6 rounded-lg w-96 max-w-[calc(100vw-2rem)]">
        <h3 className="text-xl text-roulette-gold mb-4">
          Configuration : {methods.find((m) => m.id === methodId)?.name}
        </h3>

        <div className="mb-4">
          <label className="block text-roulette-gold/80 text-sm mb-2">
            Mise de base (€)
          </label>
          <NumberField
            decimal
            value={betUnit}
            onChange={setBetUnit}
            className="bg-roulette-roi text-white p-2 rounded w-full"
          />
        </div>

        <div className="flex justify-end gap-4">
          <button
            onClick={handleSave}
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
