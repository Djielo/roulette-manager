import { FC, ReactNode, useState } from 'react'
import DevTools from '../debug/DevTools'
import SettingsModal from '../settings/SettingsModal'
import Alert from '../shared/Alert';

interface MainLayoutProps {
  children: ReactNode
}

const MainLayout: FC<MainLayoutProps> = ({ children }) => {
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="min-h-screen bg-roulette-navy">
      <Alert />
      <header className="border-b border-roulette-gold/30">
        <div className="flex items-center justify-between py-4 px-4">
          <h1 className="text-2xl font-bold text-roulette-gold">Gestionnaire de Méthodes Roulette</h1>
          <button
            onClick={() => setSettingsOpen(true)}
            title="Paramètres"
            aria-label="Paramètres"
            className="text-2xl leading-none text-roulette-gold hover:text-roulette-gold/80"
          >
            ⚙️
          </button>
        </div>
      </header>
      <main className="max-w-full max-h-max py-4 px-4">
        {children}
      </main>
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
      {import.meta.env.DEV && <DevTools />}
    </div>
  )
}

export default MainLayout