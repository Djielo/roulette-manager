import { FC } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'

import { getEngine } from '../../methods'
import { Method } from '../../types/methodsTypes'
import { useSettingsStore } from '../../store/useSettingsStore'
import { useRouletteStore } from '../../store/useRouletteStore'
import { formatEuros } from '../../utils/rouletteUtils'

interface MethodsListProps {
  onConfigure?: (id: string) => void // Affiche l'engrenage de chaque méthode
}

// Choix et ordre des méthodes, à cocher et à glisser
const MethodsList: FC<MethodsListProps> = ({ onConfigure }) => {
  const {
    sessionLocked,
    getMethodConfig,
    getSortedMethods,
    reorderMethods,
    pendingMethods,
    setPendingMethods,
  } = useRouletteStore();

  const doubleZero = useSettingsStore((state) => state.doubleZero);

  const sortedMethods = getSortedMethods();
  const isBlocked = (id: string) =>
    doubleZero && Boolean(getEngine(id).isEuropeanOnly);

  const handleToggleMethod = (id: string) => {
    const isSelected = pendingMethods.includes(id);
    if (isSelected) {
      setPendingMethods(pendingMethods.filter(methodId => methodId !== id));
    } else {
      setPendingMethods([...pendingMethods, id]);
    }
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
  
    const sourceIndex = result.source.index;
    const destinationIndex = result.destination.index;

    // Ne permettre que le déplacement entre méthodes sélectionnées
    if (sourceIndex >= pendingMethods.length || destinationIndex >= pendingMethods.length) return;

    reorderMethods(sourceIndex, destinationIndex);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="methods">
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            // Cinq méthodes visibles, les autres en faisant défiler
            className="space-y-2 max-h-[20rem] sm:max-h-[14.5rem] overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-roulette-gold/80"
          >
            {sortedMethods.map((method: Method, index) => (
              <Draggable
                key={`method-${method.id}`}
                draggableId={`method-${method.id}`}
                index={index}
                isDragDisabled={!pendingMethods.includes(method.id) || sessionLocked}
              >
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`
                      flex items-center justify-between py-2 px-3
                      ${pendingMethods.includes(method.id) ? 'bg-roulette-roi/50' : ''}
                      ${snapshot.isDragging ? 'bg-roulette-roi shadow-lg' : ''}
                      ${pendingMethods.includes(method.id) ? 'cursor-move' : ''}
                      rounded transition-colors
                    `}
                  >
                    <label className="flex items-center gap-2 text-white">
                      <input
                        type="checkbox"
                        disabled={
                          sessionLocked ||
                          (isBlocked(method.id) &&
                            !pendingMethods.includes(method.id))
                        }
                        checked={pendingMethods.includes(method.id)}
                        onChange={() => handleToggleMethod(method.id)}
                        className="rounded border-roulette-gold/30"
                      />
                      <span>{method.name}</span>
                      <span className="text-white/50 text-sm">
                        {isBlocked(method.id)
                          ? "table européenne seulement"
                          : `jusqu'à ${getEngine(method.id).getMaxBets()} mises`}
                      </span>
                    </label>

                    {onConfigure && !sessionLocked && (
                      <div className="flex items-center gap-2">
                        {getMethodConfig(method.id).isConfigured && (
                          <span className="text-green-500 text-sm">
                            {formatEuros(getMethodConfig(method.id).betUnit)} ✓
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onConfigure(method.id)}
                          title="Configurer"
                          aria-label={`Configurer ${method.name}`}
                          className="text-roulette-gold hover:text-roulette-gold/80"
                        >
                          ⚙️
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};

export default MethodsList
