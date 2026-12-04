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
    <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Proveedor</th>
            <th className="text-right">Cantidad</th>
            <th className="text-right">Costo</th>
            <th className="hidden text-right sm:table-cell">Por {producto.unidadSimbolo}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-tinta/10">
          {compras.data.length === 0 && (
            <tr>
              <td colSpan={5} className="px-3 py-6 text-center text-tinta/55">
                Todavía no se ha comprado este producto
              </td>
            </tr>
          )}
          {compras.data.map((c, indice) => (
            <tr key={c.compra + indice} className={c.estado === 'ANULADA' ? 'text-tinta/55 line-through' : ''}>
              <td>
                <Link to={'/compras/' + c.compra} className="text-acento hover:underline">
                  {fecha(c.fecha)}
                </Link>
              </td>
              <td>{c.proveedor}</td>
              <td className="text-right">
                {cantidad(c.cantidad)} <span className="text-xs text-tinta/55">{c.unidad.toLowerCase()}</span>
              </td>
              <td className="text-right">{pesos(c.costoUnidad)}</td>
              <td className="hidden text-right sm:table-cell">{pesos(c.costoBase)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
