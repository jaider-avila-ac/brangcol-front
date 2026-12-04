import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import Anular from '../inventario/Anular'
import Dato from '../inventario/Dato'
import { cotizacionesApi } from './api'
import { abrirImpresion } from './imprimir'
import RevisionesCotizacion from './RevisionesCotizacion'
import TablaLineas from './TablaLineas'
import TotalesVenta from './TotalesVenta'
import { estadoCotizacion, estadoVenta, sePuedeCorregir, sePuedeFacturar } from './textos'

export default function DetalleCotizacion() {
  const { codigo } = useParams()
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const cotizacion = useQuery({ queryKey: ['cotizacion', codigo], queryFn: () => cotizacionesApi.obtener(codigo) })
  const anular = useMutation({
    mutationFn: (motivo) => cotizacionesApi.anular(codigo, motivo),
    onSuccess: (datos) => {
      consultas.setQueryData(['cotizacion', codigo], datos)
      consultas.invalidateQueries({ queryKey: ['cotizaciones'] })
    },
  })

  if (cotizacion.isPending) {
    return <Cargando />
  }
  if (cotizacion.isError) {
    return <Alerta>{cotizacion.error.message}</Alerta>
  }
  const c = cotizacion.data
  const gestiona = tienePermiso(sesion, 'ventas:cotizacion:gestionar')

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to="/cotizaciones" className="text-sm text-morado hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      <section className="grid grid-cols-2 gap-4 border border-azul/10 bg-blanco p-4 md:grid-cols-4">
        <Dato etiqueta="Cotización" valor={c.numero + (c.revision > 1 ? ' (versión ' + c.revision + ')' : '')} />
        <Dato etiqueta="Cliente" valor={c.cliente + (c.clienteDocumento ? ' · ' + c.clienteDocumento : '')} />
        <Dato etiqueta="Fecha" valor={fecha(c.fecha)} />
        <Dato etiqueta="Válida hasta" valor={fecha(c.venceEn)} />
        <Dato etiqueta="Vendedor" valor={c.vendedor || '—'} />
        <Dato etiqueta="Estado" valor={estadoCotizacion(c)} />
        <Dato etiqueta="Total" valor={c.mostrarTotal ? pesos(c.total) : pesos(c.total) + ' (oculto en el documento)'} />
        {c.condiciones && <Dato etiqueta="Condiciones" valor={c.condiciones} />}
        {c.observaciones && <Dato etiqueta="Observaciones" valor={c.observaciones} />}
        {c.motivoAnulacion && <Dato etiqueta="Motivo de la anulación" valor={c.motivoAnulacion} />}
      </section>

      <TablaLineas lineas={c.lineas} conFacturada />
      <div className="ml-auto w-full max-w-xs">
        <TotalesVenta suma={{ subtotal: Number(c.subtotal), descuento: Number(c.descuento), impuesto: Number(c.impuesto), total: Number(c.total) }} />
      </div>

      {c.facturas.length > 0 && (
        <section className="flex flex-col gap-2 border border-azul/10 bg-blanco p-4">
          <p className="font-semibold">Facturas de esta cotización</p>
          <ul className="divide-y divide-azul/10 text-sm">
            {c.facturas.map((f) => (
              <li key={f.codigo} className="flex justify-between gap-3 py-2">
                <Link to={'/ventas/' + f.codigo} className="text-morado hover:underline">
                  {f.numero} · {fecha(f.fecha)}
                </Link>
                <span>
                  {pesos(f.total)} <span className="ml-2 text-xs text-negro/55">{estadoVenta(f)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <RevisionesCotizacion revisiones={c.revisiones} />

      <div className="flex flex-wrap gap-2">
        <Boton icono="bi-printer" onClick={() => abrirImpresion('cotizacion', c.codigo, 'CARTA')}>
          Imprimir o PDF
        </Boton>
        <Boton variante="secundario" icono="bi-file-earmark" onClick={() => abrirImpresion('cotizacion', c.codigo, 'MEDIA_CARTA')}>
          Media carta
        </Boton>
        {sePuedeFacturar(c) && tienePermiso(sesion, 'ventas:factura:emitir') && (
          <Boton variante="secundario" icono="bi-receipt" onClick={() => navegar('/ventas/nueva?cotizacion=' + c.codigo)}>
            Facturar
          </Boton>
        )}
        {gestiona && sePuedeCorregir(c) && (
          <Boton variante="secundario" icono="bi-pencil" onClick={() => navegar('/cotizaciones/' + c.codigo + '/corregir')}>
            Corregir
          </Boton>
        )}
      </div>

      {gestiona && sePuedeCorregir(c) && (
        <div>
          <Anular texto="Anular cotización" cargando={anular.isPending} error={anular.error} onAnular={(motivo) => anular.mutate(motivo)} />
        </div>
      )}
    </div>
  )
}
