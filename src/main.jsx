import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { ponerFavicon } from './components/marca/favicon'
import { iniciarSentry, LimiteErrores } from './config/sentry'
import { sinCerosALaIzquierda } from './config/camposNumero'
import { aplicarTema, temaGuardado } from './config/tema'
import ErrorPantalla from './modulos/inicio/ErrorPantalla'
import { rutas } from './rutas'
import './index.css'

aplicarTema(temaGuardado())
ponerFavicon()
iniciarSentry()
sinCerosALaIzquierda()

const consultas = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30000,
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LimiteErrores fallback={<ErrorPantalla />}>
      <QueryClientProvider client={consultas}>
        <RouterProvider router={rutas} />
      </QueryClientProvider>
    </LimiteErrores>
  </StrictMode>,
)
