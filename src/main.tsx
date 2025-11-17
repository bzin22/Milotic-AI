import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useAtomValue } from 'jotai'
import './index.css'
import App from './App.tsx'
import { queryClient } from './lib/queryClient'
import { developerModeAtom } from './store/atoms'

// Load diagnostic utilities in development
if (import.meta.env.DEV) {
  import('./utils/diagnostics').then(() => {
    console.log('🔍 Diagnostic utilities loaded. Use window.diagnoseStoreBrandCreation() or window.quickUserCheck()');
  });
}

// DevTools wrapper that checks developer mode atom
function DevToolsWrapper() {
  const developerMode = useAtomValue(developerModeAtom)
  
  if (!import.meta.env.DEV || !developerMode) {
    return null
  }
  
  return <ReactQueryDevtools initialIsOpen={false} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <DevToolsWrapper />
    </QueryClientProvider>
  </StrictMode>,
)
