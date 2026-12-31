// App.tsx
import { FC } from 'react'
import MainLayout from './components/layout/MainLayout'
import MethodManager from './components/manager/MethodManager'
// import RouletteTable from './components/roulette/RouletteTable'
import MethodView from '../src/components/methods/MethodView'

const App: FC = () => {
  return (
    <MainLayout>
      <div className="grid grid-cols-[1fr_1.6fr] gap-4 h-full min-h-[34rem]">
        <div className="min-h-0">
          {/* Manager */}
          <MethodManager />
        </div>

        {/* Section méthodes */}
        <div className="border-2 border-roulette-gold/30 rounded-lg min-h-0">
          <MethodView />
        </div>
      </div>
    </MainLayout>
  )
}

export default App