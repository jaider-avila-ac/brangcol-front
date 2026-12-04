import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { inventarioApi } from './api'

// La consulta de existencias que usan el inventario, el conteo y el buscador: filtro { texto, bodega, soloBajoMinimo, pagina, tamano }
export function useExistencias(filtro, habilitada = true) {
  return useQuery({
    queryKey: ['existencias', 'lista', filtro],
    queryFn: () => inventarioApi.existencias(filtro),
    placeholderData: keepPreviousData,
    enabled: habilitada,
  })
}
