import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { pesos } from '../../config/formato'
import { tesoreriaApi } from './api'
import { DENOMINACIONES } from './textos'

// Conteo a ciegas: el cajero cuenta lo que tiene y solo al cerrar ve si cuadra
export default function ConteoCierre({ turno, onCerrado, onCancelar }) {
  const [cantidades, setCantidades] = useState({})
  const [observacion, setObservacion] = useState('')
  const cerrar = useMutation({
    mutationFn: () => {
      const billetes = []
      for (const d of DENOMINACIONES) {
        const cantidad = Number(cantidades[d] || 0)
        if (cantidad > 0) {
          billetes.push({ denominacion: d, cantidad })
        }
      }
      return tesoreriaApi.cerrarTurno(turno, billetes, observacion)
    },
    onSuccess: onCerrado,
  })

  let total = 0
  for (const d of DENOMINACIONES) {
    total += d * Number(cantidades[d] || 0)
  }

  return (
    <section className="flex flex-col gap-4 border border-azul/10 bg-blanco p-4">
      <div>
        <p className="font-semibold">Cuente el efectivo de la caja</p>
        <p className="text-sm text-negro/55">Anote cuántos billetes y monedas hay de cada valor, incluida la base con la que abrió.</p>
      </div>
      {cerrar.isError && <Alerta>{cerrar.error.message}</Alerta>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {DENOMINACIONES.map((d) => (
          <label key={d} className="flex items-center justify-between gap-2 border border-azul/10 px-3 py-2 text-sm">
            <span className="font-medium">{pesos(d)}</span>
            <input
              type="number"
              min="0"
              step="1"
              value={cantidades[d] || ''}
              onChange={(e) => setCantidades({ ...cantidades, [d]: e.target.value })}
              placeholder="0"
              className="w-20 border border-azul/10 bg-blanco px-2 py-1 text-right outline-none focus:border-morado"
            />
          </label>
        ))}
      </div>
      <p className="text-lg">
        Total contado: <strong>{pesos(total)}</strong>
      </p>
      <input value={observacion} onChange={(e) => setObservacion(e.target.value)} maxLength={300} placeholder="Nota (opcional)" className="border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado" />
      <div className="flex flex-wrap gap-2">
        <Boton icono="bi-lock" cargando={cerrar.isPending} onClick={() => cerrar.mutate()}>
          Cerrar turno
        </Boton>
        <Boton variante="secundario" onClick={onCancelar}>
          Cancelar
        </Boton>
      </div>
    </section>
  )
}
