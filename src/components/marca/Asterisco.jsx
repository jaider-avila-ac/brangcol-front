import { ASTERISCO, CAJA_ASTERISCO } from './trazosLogo'

// El asterisco del isotipo girando: el cargador del programa
export default function Asterisco({ className = 'h-5 w-5 fill-acento' }) {
  return (
    <svg viewBox={CAJA_ASTERISCO} className={'animate-asterisco shrink-0 ' + className} role="status" aria-label="Cargando">
      <path d={ASTERISCO} />
    </svg>
  )
}
