import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import { pesos } from '../../config/formato'
import { comprasApi } from './api'

// A quien se le debe, cuanto esta vencido y el saldo a favor que se tiene con cada proveedor
export default function CuentasPorPagar() {
  const navegar = useNavigate()
  const deudas = useQuery({ queryKey: ['compras', 'por-pagar'], queryFn: comprasApi.deudas })

  if (deudas.isPending) {
    return <Cargando />
  }
  if (deudas.isError) {
    return <Alerta>{deudas.error.message}</Alerta>
  }
  let total = 0
  let vencido = 0
  for (const d of deudas.data) {
    total += Number(d.total)
    vencido += Number(d.vencido)
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-suave">
        Debe en total <span className="font-semibold text-texto">{pesos(total)}</span>
        {vencido > 0 && (
          <>
            , de los cuales <span className="font-semibold text-texto">{pesos(vencido)}</span> ya vencieron
          </>
        )}
        .
      </p>
      <div className="overflow-x-auto border border-borde bg-superficie">
        <table className="w-full text-sm">
          <thead className="bg-superficie-alt text-left text-suave">
            <tr>
              <th className="px-3 py-2 font-medium">Proveedor</th>
              <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">Al día</th>
              <th className="px-3 py-2 text-right font-medium">Vencido</th>
              <th className="px-3 py-2 text-right font-medium">Debe</th>
              <th className="hidden px-3 py-2 text-right font-medium md:table-cell">A favor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {deudas.data.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-suave">
                  No le debe nada a ningún proveedor
                </td>
              </tr>
            )}
            {deudas.data.map((d) => (
              <tr key={d.codigo} onClick={() => navegar('/compras/proveedores/' + d.codigo)} className="cursor-pointer hover:bg-superficie-alt">
                <td className="px-3 py-2 font-medium">{d.nombre}</td>
                <td className="hidden px-3 py-2 text-right sm:table-cell">{pesos(d.vigente)}</td>
                <td className="px-3 py-2 text-right">{Number(d.vencido) > 0 ? pesos(d.vencido) : '—'}</td>
                <td className="px-3 py-2 text-right font-semibold">{pesos(d.total)}</td>
                <td className="hidden px-3 py-2 text-right md:table-cell">{Number(d.saldoFavor) > 0 ? pesos(d.saldoFavor) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
