import { FC } from 'react'

import CyclicMode from './CyclicMode'
import MethodsList from './MethodsList'

interface MethodsModalProps {
  isOpen: boolean
  onClose: () => void
  setConfigMethodId: (id: string | null) => void
}

const MethodsModal: FC<MethodsModalProps> = ({ isOpen, onClose, setConfigMethodId }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-roulette-navy border-2 border-roulette-gold/30 p-6 rounded-lg w-[800px] max-w-[95vw]">
        <div className='flex justify-between'>
          <h3 className="text-xl text-roulette-gold mb-4">Sélectionner et configurer les méthodes (⚙️)</h3>
          <CyclicMode />
        </div>

        <MethodsList onConfigure={setConfigMethodId} />

        <div className="flex justify-end gap-4 mt-4">
          <button
            onClick={onClose}
            className="bg-roulette-red text-white px-4 py-2 rounded"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default MethodsModal