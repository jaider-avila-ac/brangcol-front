import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import Seccion from '../../components/ui/Seccion'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { carteraApi } from './api'
import { estadoFactura } from './textos'
import PagarFactura from './PagarFactura'

// Las facturas que el cliente debe: se paga una (Pagar) o un pago general que se reparte de la mas antigua a la mas nueva
export default function FacturasPorCobrar({ cliente }) {
  const { data: sesion } = useSesion()
  const estado = useQuery({ queryKey: ['cartera', 'cliente', cliente], queryFn: () => carteraApi.estadoCuenta(cliente) })
  if (!estado.data) {
    return null
  }
  const e = estado.data
  const pendientes = e.facturas.filter((f) => Number(f.saldo) > 0)
  if (pendientes.length === 0) {
    return null
  }
  const cobra = tienePermiso(sesion, 'cartera:pago:registrar')

  return (
    <Seccion titulo={'Facturas por pagar (' + pendientes.length + ')'} ayuda={'Debe ' + pesos(e.resumen.debe)} enlace={'/cartera/clientes/' + cliente} textoEnlace="Estado de cuenta">
      {cobra && pendientes.length > 1 && (
        <div className="self-start">
          <PagarFactura cliente={cliente} texto="Registrar pago" variante="primario" icono="bi-cash" />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Factura</th>
              <th className="hidden md:table-cell">Vence</th>
              <th className="text-right">Debe</th>
              <th className="hidden sm:table-cell">Estado</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {pendientes.map((f) => (
              <tr key={f.codigo}>
                <td>
                  <Link to={'/ventas/' + f.codigo} className="font-medium text-acento hover:underline">
                    {f.numero}
                  </Link>
                  <p className="text-xs text-tinta/55">{fecha(f.fecha)}</p>
                </td>
                <td className="hidden md:table-cell">{f.vencimiento ? fecha(f.vencimiento) : 'De contado'}</td>
                <td className="text-right font-medium">{pesos(f.saldo)}</td>
                <td className={'hidden sm:table-cell ' + (f.estado === 'VENCIDA' ? 'font-semibold text-acento' : '')}>{estadoFactura(f)}</td>
                <td>
                  <div className="flex justify-end gap-2">
                    <Link to={'/ventas/' + f.codigo} className="inline-flex items-center gap-1 px-3 py-2 text-sm text-acento hover:underline">
                      <i className="bi bi-eye" /> Ver
                    </Link>
                    {cobra && <PagarFactura cliente={cliente} factura={f.codigo} />}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Seccion>
  )
}
