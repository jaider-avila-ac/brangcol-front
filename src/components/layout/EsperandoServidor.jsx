import { useIsFetching } from '@tanstack/react-query'
import Asterisco from '../marca/Asterisco'
import { useTardanza } from '../ui/useTardanza'

// Cuando se actualizan datos que ya estan en pantalla y el servidor tarda (internet lento), un aviso pequeno
export default function EsperandoServidor() {
  const actualizando = useIsFetching({ predicate: (consulta) => consulta.state.data !== undefined })
  const lento = useTardanza(actualizando > 0, 800)
  if (!lento) {
    return null
  }
  return (
    <span title="Esperando al servidor" className="flex h-10 items-center gap-2 px-2 text-xs text-tinta/55">
      <Asterisco className="h-5 w-5 fill-acento" />
      <span className="hidden sm:inline">Actualizando</span>
    </span>
  )
}
