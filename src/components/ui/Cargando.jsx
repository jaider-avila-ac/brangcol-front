import Asterisco from '../marca/Asterisco'
import { useTardanza } from './useTardanza'

// Mientras llegan los datos de una pantalla; solo aparece si la espera pasa de medio segundo
export default function Cargando({ texto = 'Cargando...' }) {
  const lento = useTardanza(true)
  if (!lento) {
    return null
  }
  return (
    <div className="flex h-full items-center justify-center gap-3 p-8 text-sm text-tinta/55">
      <Asterisco className="h-7 w-7 fill-acento" />
      {texto}
    </div>
  )
}
