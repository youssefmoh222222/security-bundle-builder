import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { catalog } from './data/catalog'
import { SystemProvider } from './state/SystemProvider'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SystemProvider catalog={catalog}>
      <App />
    </SystemProvider>
  </StrictMode>,
)
