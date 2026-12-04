import { useIsFetching, useIsMutating } from '@tanstack/react-query'
import Asterisco from '../marca/Asterisco'
import { useTardanza } from './useTardanza'

// El unico cargador del programa: el asterisco del isotipo girando, siempre centrado sobre el contenido.
// Se activa con cualquier consulta o guardado (o con "esperando") y solo aparece si tarda mas de medio segundo.
export default function Precargador({ esperando = false }) {
  const consultando = useIsFetching()
  const guardando = useIsMutating()
  const lento = useTardanza(esperando || consultando + guardando > 0)
  if (!lento) {
    return null
  }
  return (
    <div className="absolute inset-0 z-30 flex cursor-wait items-center justify-center bg-fondo/75">
      <Asterisco className="h-12 w-12 fill-acento" />
    </div>
  )
}
