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
      {cargando && <p className="text-sm text-tinta/55">Agregando...</p>}
      {lineas.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Costo sin IVA</th>
                <th>IVA</th>
                <th className="text-right">Subtotal</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-tinta/10">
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
