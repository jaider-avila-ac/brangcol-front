import { useCallback, useSyncExternalStore } from 'react'
import { useQueryClient } from '@tanstack/react-query'

// Lo que el usuario esta esperando: consultas que aun no tienen datos (cargando o en pausa por falta de internet)
// y guardados pendientes. Lo que ya se ve en pantalla y solo se actualiza no cuenta.
export function useEsperas() {
  const cliente = useQueryClient()
  const consultas = cliente.getQueryCache()
  const guardados = cliente.getMutationCache()

  const suscribir = useCallback(
    (avisar) => {
      const quitarConsultas = consultas.subscribe(avisar)
      const quitarGuardados = guardados.subscribe(avisar)
      return () => {
        quitarConsultas()
        quitarGuardados()
      }
    },
    [consultas, guardados],
  )

  const contarConsultas = () => consultas.findAll({ predicate: (q) => q.state.data === undefined && q.state.fetchStatus !== 'idle' }).length
  const contarGuardados = () => guardados.findAll({ status: 'pending' }).length

  return {
    consultas: useSyncExternalStore(suscribir, contarConsultas),
    guardados: useSyncExternalStore(suscribir, contarGuardados),
  }
}
