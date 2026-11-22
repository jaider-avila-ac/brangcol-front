import { useQuery } from '@tanstack/react-query'
import { cantidad } from '../../config/formato'
import { inventarioApi } from './api'

// Cuanto hay del producto en cada bodega y el total
export default function ExistenciasPorBodega({ item, unidad }) {
  const existencias = useQuery({ queryKey: ['existencias', 'bodegas', item], queryFn: () => inventarioApi.porBodega(item) })

  if (!existencias.data) {
    return null
  }
  let total = 0
  for (const e of existencias.data) {
    total += Number(e.cantidad)
  }
  return (
    <div className="overflow-x-auto border border-borde bg-superficie">
      <table className="w-full text-sm">
        <thead className="bg-superficie-alt text-left text-suave">
          <tr>
            <th className="px-3 py-2 font-medium">Bodega</th>
            <th className="px-3 py-2 text-right font-medium">Hay</th>
            <th className="px-3 py-2 text-right font-medium">Avisar desde</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-borde">
          {existencias.data.map((e) => {
            const porAcabarse = e.minimo !== null && Number(e.cantidad) <= Number(e.minimo)
            return (
              <tr key={e.bodega}>
                <td className="px-3 py-2">{e.nombre}</td>
                <td className={'px-3 py-2 text-right whitespace-nowrap ' + (porAcabarse ? 'font-semibold text-marca' : '')}>
                  {porAcabarse && <i className="bi bi-exclamation-circle mr-1" />}
                  {cantidad(e.cantidad)} {unidad}
                </td>
                <td className="px-3 py-2 text-right text-suave">{e.minimo === null ? '—' : cantidad(e.minimo)}</td>
              </tr>
            )
          })}
          {existencias.data.length > 1 && (
            <tr className="font-semibold">
              <td className="px-3 py-2">Total</td>
              <td className="px-3 py-2 text-right whitespace-nowrap">
                {cantidad(total)} {unidad}
              </td>
              <td />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
