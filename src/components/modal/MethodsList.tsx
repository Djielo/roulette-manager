import { FC } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'

import { Method } from '../../types/methodsTypes'
import { useRouletteStore } from '../../store/useRouletteStore'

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

  const sortedMethods = getSortedMethods();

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
            className="space-y-2"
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
                        disabled={sessionLocked}
                        checked={pendingMethods.includes(method.id)}
                        onChange={() => handleToggleMethod(method.id)}
                        className="rounded border-roulette-gold/30"
                      />
                      <span>{method.name}</span>
                        {!method.ready && (
                          <span className="text-white/50 text-sm">(bientôt disponible)</span>
                        )}
                    </label>

                    <div className="flex items-center gap-2">
                      {onConfigure && !sessionLocked && getMethodConfig(method.id)?.isConfigured && (
                        <>
                          <span className="text-green-500 relative group">
                            ✓
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-roulette-navy border border-roulette-gold/30 rounded p-2 text-white text-sm whitespace-nowrap">
                              Mise de base: {getMethodConfig(method.id)?.betUnit}€
                            </div>
                          </span>
                          <button
                            onClick={() => onConfigure(method.id)}
                            className="text-roulette-gold hover:text-roulette-gold/80"
                          >
                            ✎
                          </button>
                        </>
                      )}
                      {onConfigure && !sessionLocked && !getMethodConfig(method.id)?.isConfigured && (
                        <button
                          onClick={() => onConfigure(method.id)}
                          className="text-roulette-gold hover:text-roulette-gold/80"
                        >
                          ⚙️
                        </button>
                      )}
                    </div>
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
