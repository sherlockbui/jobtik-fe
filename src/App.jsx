import './styles/App.css'
import { AppRouter } from './routes/appRoute'
import { RootContextProviders } from './providers/RootContextProviders'

function App() {
  return (
    <RootContextProviders>
      <AppRouter />
    </RootContextProviders>
  )
}

export default App
