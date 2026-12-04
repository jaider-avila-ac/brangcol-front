import { useQueryClient } from '@tanstack/react-query'
import Asterisco from '../marca/Asterisco'
import Boton from './Boton'
import { useEnLinea } from './useEnLinea'
import { useEsperas } from './useEsperas'
import { useTardanza } from './useTardanza'

const MUY_LENTO = 10000

// El unico cargador del programa: el asterisco del isotipo girando, siempre centrado sobre el contenido.
// Aparece cuando todavia no hay datos que mostrar o cuando se guarda algo (o con "esperando"), nunca sobre
// registros que ya se ven; y solo si tarda mas de medio segundo. Si tarda mucho o no hay internet, lo dice.
export default function Precargador({ esperando = false }) {
  const cliente = useQueryClient()
  const { consultas, guardados } = useEsperas()
  const enLinea = useEnLinea()
  const activo = esperando || consultas + guardados > 0
  const lento = useTardanza(activo)
  const muyLento = useTardanza(activo, MUY_LENTO)
  if (!lento) {
    return null
  }

  // Solo se reintentan consultas: repetir un guardado podria crear dos veces la misma factura
  function reintentar() {
    cliente.refetchQueries({ predicate: (q) => q.state.data === undefined && q.state.fetchStatus !== 'idle' })
  }

  const aviso = !enLinea ? 'No hay conexión a internet.' : muyLento ? 'Está tardando más de lo normal. Puede ser el internet.' : null

  return (
    <div className="absolute inset-0 z-30 flex cursor-wait flex-col items-center justify-center gap-4 bg-fondo/75 px-6 text-center">
      <Asterisco className="h-12 w-12 fill-acento" />
      {aviso && (
        <div className="flex cursor-default flex-col items-center gap-3">
          <p className="text-sm text-tinta">{aviso}</p>
          {guardados > 0 || esperando ? (
            <p className="max-w-xs text-xs text-tinta/55">Espere un momento y no repita la acción.</p>
          ) : (
            <Boton variante="secundario" icono="bi-arrow-clockwise" onClick={reintentar}>
              Reintentar
            </Boton>
          )}
        </div>
      )}
    </div>
  )
}
