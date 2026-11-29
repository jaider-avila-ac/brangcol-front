import { forwardRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import BuscadorProductoVenta from './BuscadorProductoVenta'
import FilaVenta from './FilaVenta'
import { lineaDeProducto, lineaLibre } from './lineaVenta'

// Productos y servicios de la venta o cotizacion. Si el producto ya esta, suma uno a su cantidad
const LineasVenta = forwardRef(function LineasVenta({ lineas, impuestos, onCambiar, sinBuscador }, referencia) {
  const consultas = useQueryClient()
  const [error, setError] = useState(null)

  async function agregar(codigo) {
    setError(null)
    const existente = lineas.find((l) => l.item === codigo && !l.presentacion && !l.en && !l.cotizacionLinea && !l.medida)
    if (existente) {
      cambiar({ ...existente, cantidad: String(Number(existente.cantidad || 0) + 1) })
      return
    }
    try {
      const linea = await lineaDeProducto(consultas, codigo)
      onCambiar([...lineas, linea])
    } catch (e) {
      setError(e)
    }
  }

  function cambiar(linea) {
    const nuevas = []
    for (const l of lineas) {
      nuevas.push(l.clave === linea.clave ? linea : l)
    }
    onCambiar(nuevas)
  }

  // Una autorizacion vale para todo el documento
  function autorizar(datos) {
    onCambiar(lineas.map((l) => ({ ...l, autorizacion: datos.codigo, autorizadoPor: datos.autorizado })))
  }

  function quitar(clave) {
    onCambiar(lineas.filter((l) => l.clave !== clave))
  }

  return (
    <div className="flex flex-col gap-3">
      {!sinBuscador && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex-1">
            <BuscadorProductoVenta ref={referencia} onElegir={agregar} />
          </div>
          <button type="button" onClick={() => onCambiar([...lineas, lineaLibre()])} className="flex items-center justify-center gap-2 border border-borde bg-superficie px-3 py-2 text-sm hover:bg-superficie-alt">
            <i className="bi bi-plus-lg" /> Otro servicio
          </button>
        </div>
      )}
      {error && <Alerta>{error.message}</Alerta>}
      {lineas.length === 0 ? (
        <p className="py-6 text-center text-sm text-suave">Todavía no hay productos</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-suave">
              <tr>
                <th className="pb-1 font-medium">Producto o servicio</th>
                <th className="pb-1 font-medium">Cantidad</th>
                <th className="pb-1 font-medium">Precio sin IVA</th>
                <th className="pb-1 font-medium">Desc. %</th>
                <th className="pb-1 text-right font-medium">Total</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {lineas.map((l) => (
                <FilaVenta key={l.clave} linea={l} impuestos={impuestos} onCambiar={cambiar} onQuitar={() => quitar(l.clave)} onAutorizar={autorizar} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
})

export default LineasVenta
