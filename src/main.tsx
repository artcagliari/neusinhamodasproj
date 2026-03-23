import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import './styles/globals.css'
import App from './App.tsx'
import { AuthProvider } from './features/auth/auth.context'

const queryClient = new QueryClient()
const useMsw = import.meta.env.VITE_USE_MSW === 'true'

if (import.meta.env.DEV && useMsw) {
  import('./mocks/browser').then(({ worker }) => worker.start({ onUnhandledRequest: 'bypass' }))
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => null)
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <App />
        <Toaster position="top-right" />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
