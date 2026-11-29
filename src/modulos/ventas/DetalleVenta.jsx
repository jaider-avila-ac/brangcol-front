import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { empresaApi } from '../empresa/api'
import Anular from '../inventario/Anular'
import Dato from '../inventario/Dato'
import VentanaDesperdicio from '../inventario/VentanaDesperdicio'
import { ventasApi } from './api'
import { abrirImpresion } from './imprimir'
import TablaLineas from './TablaLineas'
import TotalesVenta from './TotalesVenta'
import { CLASE, FORMA_PAGO, estadoVenta } from './textos'

const ORIGEN = { SALDO_FAVOR: 'Descontado del saldo a favor', NOTA_CREDITO: 'Nota crédito' }

export default function DetalleVenta() {
  const { codigo } = useParams()
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const venta = useQuery({ queryKey: ['venta', codigo], queryFn: () => ventasApi.obtener(codigo) })
  const [desperdicio, setDesperdicio] = useState(false)
  const documentos = useQuery({ queryKey: ['documentos'], queryFn: empresaApi.documentos, staleTime: 5 * 60 * 1000 })
  const anular = useMutation({
    mutationFn: (motivo) => ventasApi.anular(codigo, motivo),
    onSuccess: (datos) => {
      consultas.setQueryData(['venta', codigo], datos)
      consultas.invalidateQueries({ queryKey: ['ventas'] })
      consultas.invalidateQueries({ queryKey: ['existencias'] })
      consultas.invalidateQueries({ queryKey: ['cajas'] })
    },
  })

  if (venta.isPending) {
    return <Cargando />
  }
  if (venta.isError) {
    return <Alerta>{venta.error.message}</Alerta>
  }
  const v = venta.data
  const formatoSugerido = documentos.data ? (v.clase === 'COMPROBANTE_POS' ? documentos.data.impresionVentaRapida : documentos.data.impresionFactura) : 'CARTA'

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to="/ventas" className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      <section className="grid grid-cols-2 gap-4 border border-borde bg-superficie p-4 md:grid-cols-4">
        <Dato etiqueta={CLASE[v.clase]} valor={v.numero} />
        <Dato etiqueta="Cliente" valor={v.cliente + (v.clienteDocumento ? ' · ' + v.clienteDocumento : '')} />
        <Dato etiqueta="Fecha" valor={fecha(v.fecha)} />
        <Dato etiqueta="Vendedor" valor={v.vendedor || '—'} />
        <Dato etiqueta="Forma de pago" valor={FORMA_PAGO[v.formaPago] + (v.vencimiento ? ', vence ' + fecha(v.vencimiento) : '')} />
        {v.bodega && <Dato etiqueta="Salió de" valor={v.bodega} />}
        <Dato etiqueta="Estado" valor={estadoVenta(v)} />
        <Dato etiqueta="Debe" valor={pesos(v.saldo)} />
        {v.cotizacion && (
          <div>
            <p className="text-xs text-suave">Cotización</p>
            <Link to={'/cotizaciones/' + v.cotizacion} className="text-sm font-medium text-marca hover:underline">
              {v.cotizacionNumero}
            </Link>
          </div>
        )}
        {v.observaciones && <Dato etiqueta="Observaciones" valor={v.observaciones} />}
        {v.motivoAnulacion && <Dato etiqueta="Motivo de la anulación" valor={v.motivoAnulacion} />}
      </section>

      <TablaLineas lineas={v.lineas} />
      <div className="ml-auto w-full max-w-xs">
        <TotalesVenta suma={{ subtotal: Number(v.subtotal), descuento: Number(v.descuento), impuesto: Number(v.impuesto), total: Number(v.total) }} />
      </div>

      {v.pagos.length > 0 && (
        <section className="flex flex-col gap-2 border border-borde bg-superficie p-4">
          <p className="font-semibold">Pagos</p>
          <ul className="divide-y divide-borde text-sm">
            {v.pagos.map((p, indice) => (
              <li key={indice} className="flex justify-between gap-3 py-2">
                <span>
                  {p.origen === 'PAGO' ? p.medio + ' a ' + p.cuenta + (p.referencia ? ' (ref. ' + p.referencia + ')' : '') + (p.numero ? ' · ' + p.numero : '') : ORIGEN[p.origen]}
                  <span className="ml-2 text-xs text-suave">{fecha(p.fecha)}</span>
                </span>
                <span>{pesos(p.valor)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {v.notas.length > 0 && (
        <section className="flex flex-col gap-2 border border-borde bg-superficie p-4">
          <p className="font-semibold">Notas</p>
          <ul className="divide-y divide-borde text-sm">
            {v.notas.map((n) => (
              <li key={n.codigo} className="flex justify-between gap-3 py-2">
                <span>
                  {n.tipo === 'CREDITO' ? 'Nota crédito ' : 'Nota débito '}
                  {n.numero}: {n.motivo}
                  <span className="ml-2 text-xs text-suave">{fecha(n.fecha)}</span>
                </span>
                <span>{(n.tipo === 'CREDITO' ? '−' : '+') + pesos(n.total)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {v.estado === 'EMITIDA' && (
        <div className="flex flex-wrap gap-2">
          {Number(v.saldo) > 0 && !v.consumidorFinal && tienePermiso(sesion, 'cartera:pago:registrar') && (
            <Boton icono="bi-cash" onClick={() => navegar('/cartera/clientes/' + v.clienteCodigo + '?pagar=' + v.codigo)}>
              Registrar pago
            </Boton>
          )}
          {tienePermiso(sesion, 'ventas:nota:gestionar') && (
            <>
              <Boton variante="secundario" icono="bi-dash-circle" onClick={() => navegar('/ventas/' + v.codigo + '/nota?tipo=CREDITO')}>
                Nota crédito
              </Boton>
              <Boton variante="secundario" icono="bi-plus-circle" onClick={() => navegar('/ventas/' + v.codigo + '/nota?tipo=DEBITO')}>
                Nota débito
              </Boton>
            </>
          )}
          {tienePermiso(sesion, 'inventario:desperdicio:gestionar') && (
            <Boton variante="secundario" icono="bi-scissors" onClick={() => setDesperdicio(true)}>
              Desperdicio del trabajo
            </Boton>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Boton icono="bi-printer" onClick={() => abrirImpresion('venta', v.codigo, formatoSugerido)}>
          Imprimir
        </Boton>
        <Boton variante="secundario" icono="bi-receipt" onClick={() => abrirImpresion('venta', v.codigo, 'TIRILLA')}>
          Tirilla
        </Boton>
        <Boton variante="secundario" icono="bi-file-earmark" onClick={() => abrirImpresion('venta', v.codigo, 'MEDIA_CARTA')}>
          Media carta
        </Boton>
        <Boton variante="secundario" icono="bi-file-earmark-text" onClick={() => abrirImpresion('venta', v.codigo, 'CARTA')}>
          Carta o PDF
        </Boton>
      </div>

      {desperdicio && <VentanaDesperdicio venta={{ codigo: v.codigo, numero: v.numero }} onListo={() => setDesperdicio(false)} onCerrar={() => setDesperdicio(false)} />}

      {v.estado === 'EMITIDA' && tienePermiso(sesion, 'ventas:factura:anular') && (
        <div>
          <Anular texto="Anular venta" ayuda="Los pagos de esta venta se anulan (el dinero sale de la caja o banco) y los productos vuelven al inventario." cargando={anular.isPending} error={anular.error} onAnular={(motivo) => anular.mutate(motivo)} />
        </div>
      )}
    </div>
  )
}
