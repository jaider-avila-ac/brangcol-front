import { useQuery } from '@tanstack/react-query'
import { pesos } from '../../config/formato'
import { ventasApi } from './api'
import { revisarPrecio } from './revisionPrecio'

// Debajo del precio de la linea: costo y ganancia para quien puede verlos, y aviso si el precio no se puede guardar.
// Quien no tiene permiso no puede vender asi: el administrador ajusta primero si hace falta.
export default function AvisoPrecio({ linea }) {
  const reglas = useQuery({ queryKey: ['reglasPrecio'], queryFn: ventasApi.reglasPrecio, staleTime: 5 * 60 * 1000 })
  if (!reglas.data || linea.libre || linea.cotizacionLinea) {
    return null
  }
  const r = revisarPrecio(linea, reglas.data)
  const bloqueo = reglas.data.autoriza ? '' : ': no se puede guardar así'
  return (
    <div className="mt-1 flex flex-col text-xs">
      {reglas.data.veCosto && r.costo !== null && r.costo > 0 && (
        <span className="text-suave">
          Costo {pesos(r.costo)}
          {linea.en && ' por ' + linea.unidad}
          {r.ganancia !== null && ' · gana ' + pesos(r.ganancia) + (r.porcentaje !== null ? ' (' + r.porcentaje + ' %)' : '')}
        </span>
      )}
      {r.bajoCosto && <span className="font-semibold text-marca">Por debajo del costo{bloqueo}</span>}
      {r.rebaja !== null && (
        <span className="font-semibold text-marca">
          Rebaja de {r.rebaja} % sobre {pesos(linea.referencia)}
          {bloqueo}
        </span>
      )}
    </div>
  )
}
