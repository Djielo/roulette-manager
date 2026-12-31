import { FC } from 'react'
import { useRouletteStore } from '../../store/useRouletteStore'

const CyclicMode: FC = () => {
  const { cyclicMode, sessionLocked, toggleCyclicMode } = useRouletteStore()

  return (
    <label className="flex items-center gap-2 text-white mb-4">
      <input
        type="checkbox"
        disabled={sessionLocked}
        checked={cyclicMode}
        onChange={toggleCyclicMode}
        className="rounded border-roulette-gold/30"
      />
      <span>Mode cyclique</span>
    </label>
  )
}

export default CyclicMode
