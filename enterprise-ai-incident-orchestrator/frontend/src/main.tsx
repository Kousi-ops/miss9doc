import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { InvestigationProvider } from './context/InvestigationContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <InvestigationProvider>
      <App />
    </InvestigationProvider>
  </StrictMode>,
)
