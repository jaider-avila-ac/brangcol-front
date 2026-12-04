import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import Boton from '../../components/ui/Boton'
import Seccion from '../../components/ui/Seccion'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { carteraApi } from './api'
import { estadoFactura } from './textos'
import { useDespuesDelPago } from './useDespuesDelPago'
import VentanaPago from './VentanaPago'

// Las facturas que el cliente debe: se paga una (Pagar) o un pago general que se reparte de la mas antigua a la mas nueva
export default function FacturasPorCobrar({ cliente }) {
  const { data: sesion } = useSesion()
  const estado = useQuery({ queryKey: ['cartera', 'cliente', cliente], queryFn: () => carteraApi.estadoCuenta(cliente) })
  const despuesDelPago = useDespuesDelPago(cliente)
  const [pago, setPago] = useState(null)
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
        <Boton icono="bi-cash" className="self-start" onClick={() => setPago({ preferida: null })}>
          Registrar pago
        </Boton>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Factura</th>
              <th className="hidden md:table-cell">Vence</th>
              <th className="text-right">Debe</th>
              <th className="hidden sm:table-cell">Estado</th>
              {cobra && <th />}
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
                {cobra && (
                  <td className="text-right">
                    <Boton variante="secundario" onClick={() => setPago({ preferida: f.codigo })}>
                      Pagar
                    </Boton>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pago && (
        <VentanaPago
          cliente={e.cliente}
          facturas={e.facturas}
          preferida={pago.preferida}
          onListo={(datos) => {
            setPago(null)
            despuesDelPago(datos)
          }}
          onCerrar={() => setPago(null)}
        />
      )}
    </Seccion>
  )
}
