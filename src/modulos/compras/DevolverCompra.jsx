import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { cantidad } from '../../config/formato'
import { comprasApi } from './api'

const CLASE = 'border border-azul/10 bg-blanco px-2 py-1.5 text-sm outline-none focus:border-morado'

// Devolver mercancia al proveedor: sale del inventario y baja lo que se le debe (lo que sobre queda a favor)
export default function DevolverCompra({ compra, onListo }) {
  const [abierto, setAbierto] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [cantidades, setCantidades] = useState({})
  const productos = compra.lineas.filter((l) => l.item && Number(l.recibida) > Number(l.devuelta))
  const devolver = useMutation({
    mutationFn: () => {
      const lineas = []
      for (const l of productos) {
        const valor = Number(cantidades[l.orden] || 0)
        if (valor > 0) {
          lineas.push({ orden: l.orden, cantidad: valor })
        }
      }
      return comprasApi.devolver(compra.codigo, motivo, lineas)
    },
    onSuccess: (datos) => {
      setAbierto(false)
      setCantidades({})
      setMotivo('')
      onListo(datos)
    },
  })

  if (productos.length === 0) {
    return null
  }
  if (!abierto) {
    return (
      <div>
        <Boton variante="secundario" icono="bi-arrow-return-left" onClick={() => setAbierto(true)}>
          Devolver al proveedor
        </Boton>
      </div>
    )
  }
  return (
    <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
      <p className="font-semibold">Devolver al proveedor</p>
      <p className="text-sm text-negro/55">La mercancía sale del inventario al costo de esta compra y su valor baja lo que se le debe; si ya estaba pagada, queda como saldo a favor con el proveedor.</p>
      {devolver.isError && <Alerta>{devolver.error.message}</Alerta>}
      <table className="w-full text-sm">
        <tbody className="divide-y divide-azul/10">
          {productos.map((l) => (
            <tr key={l.orden}>
              <td className="py-2 pr-3">
                <p>{l.descripcion}</p>
                <p className="text-xs text-negro/55">
                  Puede devolver hasta {cantidad(Number(l.recibida) - Number(l.devuelta))} {l.unidad.toLowerCase()} (lo recibido)
                </p>
              </td>
              <td className="py-2 text-right">
                <input type="number" min="0" step="any" value={cantidades[l.orden] || ''} onChange={(e) => setCantidades({ ...cantidades, [l.orden]: e.target.value })} placeholder="0" className={CLASE + ' w-28'} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <input value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={300} placeholder="¿Por qué se devuelve?" className={CLASE + ' py-2'} />
      <div className="flex gap-2">
        <Boton cargando={devolver.isPending} disabled={motivo.trim().length < 3} onClick={() => devolver.mutate()}>
          Confirmar devolución
        </Boton>
        <Boton variante="secundario" onClick={() => setAbierto(false)}>
          Cancelar
        </Boton>
      </div>
    </section>
  )
}
