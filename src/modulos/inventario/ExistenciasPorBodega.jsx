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
    <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th>Bodega</th>
            <th className="text-right">Hay</th>
            <th className="text-right">Avisar desde</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-tinta/10">
          {existencias.data.map((e) => {
            const porAcabarse = e.minimo !== null && Number(e.cantidad) <= Number(e.minimo)
            return (
              <tr key={e.bodega}>
                <td>{e.nombre}</td>
                <td className={'px-3 py-2 text-right whitespace-nowrap ' + (porAcabarse ? 'font-semibold text-acento' : '')}>
                  {porAcabarse && <i className="bi bi-exclamation-circle mr-1" />}
                  {cantidad(e.cantidad)} {unidad}
                </td>
                <td className="text-right text-tinta/55">{e.minimo === null ? '—' : cantidad(e.minimo)}</td>
              </tr>
            )
          })}
          {existencias.data.length > 1 && (
            <tr className="font-semibold">
              <td>Total</td>
              <td className="text-right whitespace-nowrap">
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
