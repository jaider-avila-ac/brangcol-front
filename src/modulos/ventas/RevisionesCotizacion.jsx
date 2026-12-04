import { useState } from 'react'
import { cantidad, fecha, fechaHora, pesos } from '../../config/formato'

// Versiones anteriores de la cotizacion: lo que tenia antes de cada correccion
export default function RevisionesCotizacion({ revisiones }) {
  const [abierta, setAbierta] = useState(null)
  if (revisiones.length === 0) {
    return null
  }
  return (
    <section className="flex flex-col gap-2 border border-azul/10 bg-blanco p-4">
      <p className="font-semibold">Versiones anteriores</p>
      <ul className="divide-y divide-azul/10 text-sm">
        {revisiones.map((r) => (
          <li key={r.revision} className="py-2">
            <button type="button" onClick={() => setAbierta(abierta === r.revision ? null : r.revision)} className="flex w-full justify-between gap-3 text-left">
              <span>
                Versión {r.revision} del {fecha(r.datos.fecha)}
                <span className="ml-2 text-xs text-negro/55">corregida el {fechaHora(r.creadaEn)}</span>
              </span>
              <span>
                {pesos(r.datos.total)} <i className={'bi ' + (abierta === r.revision ? 'bi-chevron-up' : 'bi-chevron-down')} />
              </span>
            </button>
            {abierta === r.revision && (
              <ul className="mt-2 flex flex-col gap-1 border-l-2 border-morado pl-3 text-xs text-negro/55">
                {r.datos.lineas.map((l, indice) => (
                  <li key={indice} className="flex justify-between gap-3">
                    <span>
                      {cantidad(l.cantidad)} {String(l.unidad).toLowerCase()} · {l.descripcion}
                    </span>
                    <span>{pesos(l.total)}</span>
                  </li>
                ))}
                {r.datos.cliente && <li>Cliente: {r.datos.cliente}</li>}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
