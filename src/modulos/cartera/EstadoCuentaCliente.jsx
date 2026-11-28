import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { abrirImpresion } from '../ventas/imprimir'
import { carteraApi } from './api'
import { TIPO_RECIBO, estadoFactura } from './textos'
import VentanaPago from './VentanaPago'
import VentanaSaldoFavor from './VentanaSaldoFavor'

// Estado de cuenta: arriba siempre el cliente con lo facturado, lo pagado y lo que debe
export default function EstadoCuentaCliente() {
  const { codigo } = useParams()
  const [parametros, setParametros] = useSearchParams()
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const estado = useQuery({ queryKey: ['cartera', 'cliente', codigo], queryFn: () => carteraApi.estadoCuenta(codigo) })
  const [ventana, setVentana] = useState(parametros.get('pagar') ? 'pago' : null)
  const preferida = parametros.get('pagar')

  if (estado.isPending) {
    return <Cargando />
  }
  if (estado.isError) {
    return <Alerta>{estado.error.message}</Alerta>
  }
  const e = estado.data
  const r = e.resumen
  const cobra = tienePermiso(sesion, 'cartera:pago:registrar')
  const gestionaSaldo = tienePermiso(sesion, 'cartera:saldo_favor:gestionar')

  function cerrar() {
    setVentana(null)
    if (preferida) {
      setParametros({}, { replace: true })
    }
  }

  function alRegistrar(datos) {
    consultas.invalidateQueries({ queryKey: ['cartera'] })
    consultas.invalidateQueries({ queryKey: ['ventas'] })
    consultas.invalidateQueries({ queryKey: ['venta'] })
    consultas.invalidateQueries({ queryKey: ['cajas'] })
    cerrar()
    if (datos && datos.codigo && datos.numero !== undefined && datos.medios) {
      navegar('/cartera/recibos/' + datos.codigo)
    } else if (datos && datos.resumen) {
      consultas.setQueryData(['cartera', 'cliente', codigo], datos)
    }
  }

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <Link to="/cartera" className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>

      <section className="flex flex-col gap-4 border border-borde bg-superficie p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xl font-semibold">{e.cliente.nombre}</p>
            <p className="text-sm text-suave">{[e.cliente.documento, e.cliente.telefono, e.cliente.correo].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {cobra && (
              <Boton icono="bi-cash" onClick={() => setVentana('pago')}>
                Registrar pago
              </Boton>
            )}
            {cobra && (
              <Boton variante="secundario" icono="bi-piggy-bank" onClick={() => setVentana('anticipo')}>
                Anticipo
              </Boton>
            )}
            <Boton variante="secundario" icono="bi-printer" onClick={() => abrirImpresion('estado-cuenta', e.cliente.codigo, 'CARTA')}>
              Estado de cuenta
            </Boton>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <Cifra etiqueta="Facturado" valor={r.facturado} />
          <Cifra etiqueta="Pagado" valor={Number(r.pagado) + Number(r.notasCredito)} ayuda={Number(r.notasCredito) > 0 ? 'Incluye ' + pesos(r.notasCredito) + ' en notas crédito' : null} />
          <Cifra etiqueta="Debe" valor={r.debe} fuerte />
          <Cifra etiqueta="Vencido" valor={r.vencido} />
          <Cifra etiqueta="Saldo a favor" valor={r.saldoFavor} />
        </div>
        {Number(r.saldoFavor) > 0 && gestionaSaldo && (
          <div className="flex flex-wrap gap-2">
            {Number(r.debe) > 0 && (
              <Boton variante="secundario" icono="bi-arrow-left-right" onClick={() => setVentana('usar')}>
                Usar saldo a favor
              </Boton>
            )}
            <Boton variante="secundario" icono="bi-arrow-return-left" onClick={() => setVentana('devolver')}>
              Devolver saldo a favor
            </Boton>
          </div>
        )}
      </section>

      <section className="overflow-x-auto border border-borde bg-superficie">
        <p className="px-4 pt-3 font-semibold">Facturas</p>
        <table className="mt-2 w-full text-sm">
          <thead className="bg-superficie-alt text-left text-suave">
            <tr>
              <th className="px-3 py-2 font-medium">Factura</th>
              <th className="hidden px-3 py-2 font-medium md:table-cell">Fecha</th>
              <th className="hidden px-3 py-2 font-medium md:table-cell">Vence</th>
              <th className="px-3 py-2 text-right font-medium">Total</th>
              <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">Pagado</th>
              <th className="px-3 py-2 text-right font-medium">Debe</th>
              <th className="hidden px-3 py-2 font-medium sm:table-cell">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {e.facturas.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-suave">
                  No tiene facturas
                </td>
              </tr>
            )}
            {e.facturas.map((f) => (
              <tr key={f.codigo} onClick={() => navegar('/ventas/' + f.codigo)} className="cursor-pointer hover:bg-superficie-alt">
                <td className="px-3 py-2 font-medium">{f.numero}</td>
                <td className="hidden px-3 py-2 md:table-cell">{fecha(f.fecha)}</td>
                <td className="hidden px-3 py-2 md:table-cell">{f.vencimiento ? fecha(f.vencimiento) : 'De contado'}</td>
                <td className="px-3 py-2 text-right">{pesos(f.total)}</td>
                <td className="hidden px-3 py-2 text-right sm:table-cell">{pesos(f.pagado)}</td>
                <td className="px-3 py-2 text-right font-medium">{Number(f.saldo) > 0 ? pesos(f.saldo) : '—'}</td>
                <td className={'hidden px-3 py-2 sm:table-cell ' + (f.estado === 'VENCIDA' ? 'font-semibold text-marca' : '')}>{estadoFactura(f)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="overflow-x-auto border border-borde bg-superficie">
        <p className="px-4 pt-3 font-semibold">Pagos y anticipos</p>
        <table className="mt-2 w-full text-sm">
          <thead className="bg-superficie-alt text-left text-suave">
            <tr>
              <th className="px-3 py-2 font-medium">Recibo</th>
              <th className="hidden px-3 py-2 font-medium sm:table-cell">Fecha</th>
              <th className="px-3 py-2 text-right font-medium">Valor</th>
              <th className="hidden px-3 py-2 text-right font-medium md:table-cell">Quedó a favor</th>
              <th className="px-3 py-2 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {e.recibos.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-suave">
                  No hay pagos registrados en cartera
                </td>
              </tr>
            )}
            {e.recibos.map((p) => (
              <tr key={p.codigo} onClick={() => navegar('/cartera/recibos/' + p.codigo)} className={'cursor-pointer hover:bg-superficie-alt ' + (p.estado === 'ANULADO' ? 'text-suave line-through' : '')}>
                <td className="px-3 py-2">
                  <p className="font-medium">{p.numero}</p>
                  <p className="text-xs text-suave">{TIPO_RECIBO[p.tipo]}</p>
                </td>
                <td className="hidden px-3 py-2 sm:table-cell">{fecha(p.fecha)}</td>
                <td className="px-3 py-2 text-right">{pesos(p.valor)}</td>
                <td className="hidden px-3 py-2 text-right md:table-cell">{Number(p.aFavor) > 0 ? pesos(p.aFavor) : '—'}</td>
                <td className="px-3 py-2">{p.estado === 'ANULADO' ? 'Anulado' : 'Activo'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {(ventana === 'pago' || ventana === 'anticipo') && (
        <VentanaPago cliente={e.cliente} facturas={e.facturas} anticipo={ventana === 'anticipo'} preferida={preferida} onListo={alRegistrar} onCerrar={cerrar} />
      )}
      {(ventana === 'usar' || ventana === 'devolver') && (
        <VentanaSaldoFavor cliente={e.cliente} saldo={r.saldoFavor} facturas={e.facturas} devolver={ventana === 'devolver'} onListo={alRegistrar} onCerrar={cerrar} />
      )}
    </div>
  )
}

function Cifra({ etiqueta, valor, ayuda, fuerte }) {
  return (
    <div className="border border-borde px-3 py-2">
      <p className="text-xs text-suave">{etiqueta}</p>
      <p className={'text-lg ' + (fuerte ? 'font-semibold text-marca' : 'font-medium')}>{pesos(valor)}</p>
      {ayuda && <p className="text-xs text-suave">{ayuda}</p>}
    </div>
  )
}
