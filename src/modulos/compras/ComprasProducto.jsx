import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import { cantidad, fecha, pesos } from '../../config/formato'
import { comprasApi } from './api'

// Pestana "Compras" de la ficha del producto: a quien se le compro y a que precio
export default function ComprasProducto({ producto }) {
  const compras = useQuery({ queryKey: ['compras', 'producto', producto.codigo], queryFn: () => comprasApi.deProducto(producto.codigo) })

  if (compras.isPending) {
    return <Cargando />
  }
  if (compras.isError) {
    return <Alerta>{compras.error.message}</Alerta>
  }
  return (
    <div className="overflow-x-auto border border-borde bg-superficie">
      <table className="w-full text-sm">
        <thead className="bg-superficie-alt text-left text-suave">
          <tr>
            <th className="px-3 py-2 font-medium">Fecha</th>
            <th className="px-3 py-2 font-medium">Proveedor</th>
            <th className="px-3 py-2 text-right font-medium">Cantidad</th>
            <th className="px-3 py-2 text-right font-medium">Costo</th>
            <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">Por {producto.unidadSimbolo}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-borde">
          {compras.data.length === 0 && (
            <tr>
              <td colSpan={5} className="px-3 py-6 text-center text-suave">
                Todavía no se ha comprado este producto
              </td>
            </tr>
          )}
          {compras.data.map((c, indice) => (
            <tr key={c.compra + indice} className={c.estado === 'ANULADA' ? 'text-suave line-through' : ''}>
              <td className="px-3 py-2">
                <Link to={'/compras/' + c.compra} className="text-marca hover:underline">
                  {fecha(c.fecha)}
                </Link>
              </td>
              <td className="px-3 py-2">{c.proveedor}</td>
              <td className="px-3 py-2 text-right">
                {cantidad(c.cantidad)} <span className="text-xs text-suave">{c.unidad.toLowerCase()}</span>
              </td>
              <td className="px-3 py-2 text-right">{pesos(c.costoUnidad)}</td>
              <td className="hidden px-3 py-2 text-right sm:table-cell">{pesos(c.costoBase)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
