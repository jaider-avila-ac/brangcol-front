import { useSyncExternalStore } from 'react'

function suscribir(avisar) {
  window.addEventListener('online', avisar)
  window.addEventListener('offline', avisar)
  return () => {
    window.removeEventListener('online', avisar)
    window.removeEventListener('offline', avisar)
  }
}

// Si el equipo tiene conexion a internet
export function useEnLinea() {
  return useSyncExternalStore(suscribir, () => navigator.onLine)
}
