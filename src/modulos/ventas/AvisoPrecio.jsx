import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { pesos } from '../../config/formato'
import { ventasApi } from './api'
import { revisarPrecio } from './revisionPrecio'
import VentanaAutorizacion from './VentanaAutorizacion'

// Debajo del precio de la linea: costo y ganancia para quien puede verlos, y aviso si el precio necesita autorizacion.
// Quien no puede autorizar pide la autorizacion ahi mismo, sin cambiar de usuario.
export default function AvisoPrecio({ linea, onAutorizar }) {
  const [pidiendo, setPidiendo] = useState(false)
  const reglas = useQuery({ queryKey: ['reglasPrecio'], queryFn: ventasApi.reglasPrecio, staleTime: 5 * 60 * 1000 })
  if (!reglas.data || linea.libre || linea.cotizacionLinea) {
    return null
  }
  const r = revisarPrecio(linea, reglas.data)
  const necesita = (r.bajoCosto || r.rebaja !== null) && !reglas.data.autoriza
  return (
    <div className="mt-1 flex flex-col text-xs">
      {reglas.data.veCosto && r.costo !== null && r.costo > 0 && (
        <span className="text-suave">
          Costo {pesos(r.costo)}
          {linea.en && ' por ' + linea.unidad}
          {r.ganancia !== null && ' · gana ' + pesos(r.ganancia) + (r.porcentaje !== null ? ' (' + r.porcentaje + ' %)' : '')}
        </span>
      )}
      {r.bajoCosto && <span className="font-semibold text-marca">Por debajo del costo</span>}
      {r.rebaja !== null && (
        <span className="font-semibold text-marca">
          Rebaja de {r.rebaja} % sobre {pesos(linea.referencia)}
        </span>
      )}
      {necesita &&
        (linea.autorizacion ? (
          <span className="text-suave">
            <i className="bi bi-check2" /> Autorizado por {linea.autorizadoPor}
          </span>
        ) : (
          <button type="button" onClick={() => setPidiendo(true)} className="self-start text-marca hover:underline">
            Pedir autorización
          </button>
        ))}
      {pidiendo && (
        <VentanaAutorizacion
          onAutorizado={(datos) => {
            setPidiendo(false)
            onAutorizar(datos)
          }}
          onCerrar={() => setPidiendo(false)}
        />
      )}
    </div>
  )
}
