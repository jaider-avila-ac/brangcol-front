import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import BuscadorProductoCompra from './BuscadorProductoCompra'
import FilaProductoCompra from './FilaProductoCompra'
import { nuevaLinea } from './lineaCompra'

export default function ProductosCompra({ lineas, proveedor, onCambiar }) {
  const consultas = useQueryClient()
  const [error, setError] = useState(null)
  const [cargando, setCargando] = useState(false)

  async function agregar(codigo) {
    setError(null)
    setCargando(true)
    try {
      const linea = await nuevaLinea(consultas, codigo, proveedor)
      onCambiar([...lineas, linea])
    } catch (e) {
      setError(e)
    } finally {
      setCargando(false)
    }
  }

  function cambiar(indice, linea) {
    const copia = [...lineas]
    copia[indice] = linea
    onCambiar(copia)
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <Alerta>{error.message}</Alerta>}
      <BuscadorProductoCompra excluir={lineas.filter((l) => !l.variable).map((l) => l.item)} onElegir={agregar} />
      {cargando && <p className="text-sm text-negro/55">Agregando...</p>}
      {lineas.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-negro/55">
              <tr>
                <th className="py-2 pr-3 font-medium">Producto</th>
                <th className="py-2 pr-3 font-medium">Cantidad</th>
                <th className="py-2 pr-3 font-medium">Costo sin IVA</th>
                <th className="py-2 pr-3 font-medium">IVA</th>
                <th className="py-2 pr-3 text-right font-medium">Subtotal</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-azul/10">
              {lineas.map((l, indice) => (
                <FilaProductoCompra key={l.clave} linea={l} onCambiar={(linea) => cambiar(indice, linea)} onQuitar={() => onCambiar(lineas.filter((_, i) => i !== indice))} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
