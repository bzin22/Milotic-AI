import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Load diagnostic utilities in development
if (import.meta.env.DEV) {
  import('./utils/diagnostics').then(() => {
    console.log('🔍 Diagnostic utilities loaded. Use window.diagnoseStoreBrandCreation() or window.quickUserCheck()');
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
