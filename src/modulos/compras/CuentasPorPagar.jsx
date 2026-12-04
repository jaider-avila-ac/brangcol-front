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
      <p className="text-sm text-tinta/55">
        Debe en total <span className="font-semibold text-tinta">{pesos(total)}</span>
        {vencido > 0 && (
          <>
            , de los cuales <span className="font-semibold text-tinta">{pesos(vencido)}</span> ya vencieron
          </>
        )}
        .
      </p>
      <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Proveedor</th>
              <th className="hidden text-right sm:table-cell">Al día</th>
              <th className="text-right">Vencido</th>
              <th className="text-right">Debe</th>
              <th className="hidden text-right md:table-cell">A favor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tinta/10">
            {deudas.data.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-tinta/55">
                  No le debe nada a ningún proveedor
                </td>
              </tr>
            )}
            {deudas.data.map((d) => (
              <tr key={d.codigo} onClick={() => navegar('/compras/proveedores/' + d.codigo)} className="cursor-pointer">
                <td className="font-medium">{d.nombre}</td>
                <td className="hidden text-right sm:table-cell">{pesos(d.vigente)}</td>
                <td className="text-right">{Number(d.vencido) > 0 ? pesos(d.vencido) : '—'}</td>
                <td className="text-right font-semibold">{pesos(d.total)}</td>
                <td className="hidden text-right md:table-cell">{Number(d.saldoFavor) > 0 ? pesos(d.saldoFavor) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
