import { FC, ReactNode, useState } from 'react'
import DevTools from '../debug/DevTools'
import TableChoice from '../roulette/TableChoice'
import SettingsModal from '../settings/SettingsModal'
import Alert from '../shared/Alert';

interface MainLayoutProps {
  children: ReactNode
}

const MainLayout: FC<MainLayoutProps> = ({ children }) => {
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="min-h-screen large:h-screen flex flex-col bg-roulette-navy">
      <Alert />
      <header className="border-b border-roulette-gold/30">
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 court:py-2 px-4">
          <h1 className="text-2xl font-bold text-roulette-gold">Gestionnaire de Méthodes Roulette</h1>
          <div className="flex items-center gap-4">
            <TableChoice />
            <button
              onClick={() => setSettingsOpen(true)}
              title="Paramètres"
              aria-label="Paramètres"
              className="text-2xl leading-none text-roulette-gold hover:text-roulette-gold/80"
            >
              ⚙️
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 min-h-0 py-4 court:py-3 px-4">
        {children}
      </main>
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
      {import.meta.env.DEV && <DevTools />}
    </div>
  )
}

export default MainLayout