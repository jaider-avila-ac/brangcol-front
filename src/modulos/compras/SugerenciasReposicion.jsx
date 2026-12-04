import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { cantidad, pesos } from '../../config/formato'
import { comprasApi } from './api'
import { nuevaLinea } from './lineaCompra'

const CAMPO = 'border border-azul/10 bg-blanco px-2 py-1 text-sm outline-none focus:border-morado'

// Lo que esta en el minimo o por debajo: se elige cuanto pedir de cada uno (sugerido hasta el maximo)
export default function SugerenciasReposicion({ proveedor, yaEstan, onAgregar }) {
  const consultas = useQueryClient()
  const sugerencias = useQuery({ queryKey: ['reposicion'], queryFn: comprasApi.reposicion })
  const [elegidas, setElegidas] = useState({})
  const [agregando, setAgregando] = useState(false)
  const [error, setError] = useState(null)

  if (sugerencias.isPending) {
    return <Cargando />
  }
  if (sugerencias.isError) {
    return <Alerta>{sugerencias.error.message}</Alerta>
  }
  const lista = sugerencias.data.filter((s) => !yaEstan.includes(s.item))
  if (lista.length === 0) {
    return (
      <p className="text-sm text-negro/55">
        {sugerencias.data.length === 0 ? 'No hay productos en el mínimo. Los mínimos se fijan en Inventario.' : 'Todo lo que se está agotando ya está en la orden.'}
      </p>
    )
  }
  const valor = (s) => (elegidas[s.item] === undefined ? String(Number(s.sugerido)) : elegidas[s.item])

  async function agregar() {
    setAgregando(true)
    setError(null)
    try {
      const nuevas = []
      for (const s of lista) {
        if (Number(valor(s)) > 0) {
          const linea = await nuevaLinea(consultas, s.item, proveedor)
          nuevas.push({ ...linea, cantidad: valor(s) })
        }
      }
      onAgregar(nuevas)
      setElegidas({})
    } catch (e) {
      setError(e)
    } finally {
      setAgregando(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <Alerta>{error.message}</Alerta>}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-negro/55">
            <tr>
              <th className="px-2 pb-1 font-medium">Producto</th>
              <th className="px-2 pb-1 text-right font-medium">Hay</th>
              <th className="px-2 pb-1 text-right font-medium">Mínimo</th>
              <th className="hidden px-2 pb-1 font-medium sm:table-cell">Último proveedor</th>
              <th className="px-2 pb-1 text-right font-medium">Pedir</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-azul/10">
            {lista.map((s) => (
              <tr key={s.item}>
                <td className="px-2 py-1.5">{s.nombre}</td>
                <td className={'px-2 py-1.5 text-right ' + (Number(s.existencia) <= 0 ? 'font-semibold text-morado' : '')}>
                  {cantidad(s.existencia)} {s.unidad}
                </td>
                <td className="px-2 py-1.5 text-right">{cantidad(s.minimo)}</td>
                <td className="hidden px-2 py-1.5 text-negro/55 sm:table-cell">
                  {s.proveedorNombre || '—'}
                  {Number(s.ultimoCosto) > 0 && (
                    <span className="block text-xs">
                      {pesos(s.ultimoCosto)} por {s.unidad}
                    </span>
                  )}
                </td>
                <td className="px-2 py-1.5 text-right">
                  <input type="number" min="0" step="any" value={valor(s)} onChange={(e) => setElegidas({ ...elegidas, [s.item]: e.target.value })} className={CAMPO + ' w-24 text-right'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-negro/55">Se sugiere lo que falta para llegar al máximo (o al doble del mínimo). Con 0 no se agrega.</p>
      <div>
        <Boton variante="secundario" icono="bi-plus-lg" onClick={agregar} cargando={agregando}>
          Agregar a la orden
        </Boton>
      </div>
    </div>
  )
}
