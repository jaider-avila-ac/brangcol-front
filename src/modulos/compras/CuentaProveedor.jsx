import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { comprasApi } from './api'
import FormularioPagoProveedor from './FormularioPagoProveedor'

// Lo que se le debe a un proveedor, compra por compra, y el pago
export default function CuentaProveedor() {
  const { codigo } = useParams()
  const { data: sesion } = useSesion()
  const cuenta = useQuery({ queryKey: ['cuenta-proveedor', codigo], queryFn: () => comprasApi.cuentaProveedor(codigo) })

  if (cuenta.isPending) {
    return <Cargando />
  }
  if (cuenta.isError) {
    return <Alerta>{cuenta.error.message}</Alerta>
  }
  const c = cuenta.data
  let total = 0
  for (const p of c.pendientes) {
    total += Number(p.saldo)
  }

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to="/compras?ver=por-pagar" className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      <p className="text-lg font-semibold">
        {c.nombre}
        <span className="ml-2 text-sm font-normal text-suave">
          Debe {pesos(total)}
          {Number(c.saldoFavor) > 0 && ' · a favor ' + pesos(c.saldoFavor)}
        </span>
      </p>
      <div className="overflow-x-auto border border-borde bg-superficie">
        <table className="w-full text-sm">
          <thead className="bg-superficie-alt text-left text-suave">
            <tr>
              <th className="px-3 py-2 font-medium">Compra</th>
              <th className="px-3 py-2 font-medium">Vence</th>
              <th className="px-3 py-2 text-right font-medium">Total</th>
              <th className="px-3 py-2 text-right font-medium">Debe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {c.pendientes.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-suave">
                  No hay compras pendientes con este proveedor
                </td>
              </tr>
            )}
            {c.pendientes.map((p) => (
              <tr key={p.codigo}>
                <td className="px-3 py-2">
                  <Link to={'/compras/' + p.codigo} className="font-medium text-marca hover:underline">
                    {p.numero}
                  </Link>
                  <span className="ml-2 text-xs text-suave">{p.facturaProveedor}</span>
                </td>
                <td className="px-3 py-2">{fecha(p.vencimiento || p.fecha)}</td>
                <td className="px-3 py-2 text-right">{pesos(p.total)}</td>
                <td className="px-3 py-2 text-right font-medium">{pesos(p.saldo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {tienePermiso(sesion, 'compras:pago:gestionar') && <FormularioPagoProveedor proveedor={c} onListo={() => cuenta.refetch()} />}
    </div>
  )
}
