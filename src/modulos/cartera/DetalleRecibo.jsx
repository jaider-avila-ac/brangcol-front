import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import Anular from '../inventario/Anular'
import Dato from '../inventario/Dato'
import { abrirImpresion } from '../ventas/imprimir'
import { carteraApi } from './api'
import { TIPO_RECIBO, efectoPago } from './textos'

export default function DetalleRecibo() {
  const { codigo } = useParams()
  const { data: sesion } = useSesion()
  const consultas = useQueryClient()
  const recibo = useQuery({ queryKey: ['cartera', 'recibo', codigo], queryFn: () => carteraApi.recibo(codigo) })
  const anular = useMutation({
    mutationFn: (motivo) => carteraApi.anularRecibo(codigo, motivo),
    onSuccess: (datos) => {
      consultas.invalidateQueries({ queryKey: ['cartera'] })
      consultas.invalidateQueries({ queryKey: ['venta'] })
      consultas.invalidateQueries({ queryKey: ['ventas'] })
      consultas.setQueryData(['cartera', 'recibo', codigo], datos)
    },
  })

  if (recibo.isPending) {
    return <Cargando />
  }
  if (recibo.isError) {
    return <Alerta>{recibo.error.message}</Alerta>
  }
  const r = recibo.data
  const activo = r.estado === 'ACTIVO'

  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <Link to={'/cartera/clientes/' + r.clienteCodigo} className="text-sm text-morado hover:underline">
        <i className="bi bi-arrow-left" /> {r.cliente}
      </Link>
      <section className="grid grid-cols-2 gap-4 border border-azul/10 bg-blanco p-4 md:grid-cols-4">
        <Dato etiqueta={TIPO_RECIBO[r.tipo]} valor={r.numero} />
        <Dato etiqueta="Cliente" valor={r.cliente} />
        <Dato etiqueta="Fecha" valor={fecha(r.fecha)} />
        <Dato etiqueta="Recibió" valor={r.recibidoPor || '—'} />
        <Dato etiqueta="Valor" valor={pesos(r.valor)} />
        <Dato etiqueta="A facturas" valor={pesos(r.aplicado)} />
        <Dato etiqueta="Quedó a favor" valor={pesos(r.aFavor)} />
        <Dato etiqueta="Estado" valor={activo ? 'Activo' : 'Anulado'} />
        {r.observacion && <Dato etiqueta="Observación" valor={r.observacion} />}
        {r.motivoAnulacion && <Dato etiqueta="Motivo de la anulación" valor={r.motivoAnulacion} />}
      </section>

      <section className="flex flex-col gap-2 border border-azul/10 bg-blanco p-4">
        <p className="font-semibold">Cómo pagó</p>
        <ul className="divide-y divide-azul/10 text-sm">
          {r.medios.map((m, indice) => (
            <li key={indice} className="flex justify-between gap-3 py-2">
              <span>
                {m.medio} a {m.cuenta}
                {m.referencia && <span className="ml-2 text-xs text-negro/55">ref. {m.referencia}</span>}
              </span>
              <span>{pesos(m.valor)}</span>
            </li>
          ))}
        </ul>
      </section>

      {r.facturas.length > 0 && (
        <section className="flex flex-col gap-2 border border-azul/10 bg-blanco p-4">
          <p className="font-semibold">Facturas que pagó</p>
          <ul className="divide-y divide-azul/10 text-sm">
            {r.facturas.map((f) => (
              <li key={f.factura} className="flex justify-between gap-3 py-2">
                <Link to={'/ventas/' + f.factura} className="text-morado hover:underline">
                  {f.numero}
                </Link>
                <span className="text-right">
                  {pesos(f.valor)}
                  {efectoPago(f.saldoDespues) && <span className="block text-xs text-negro/55">{efectoPago(f.saldoDespues)}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        <Boton icono="bi-printer" onClick={() => abrirImpresion('recibo', r.codigo, 'MEDIA_CARTA')}>
          Imprimir recibo
        </Boton>
        <Boton variante="secundario" icono="bi-receipt" onClick={() => abrirImpresion('recibo', r.codigo, 'TIRILLA')}>
          Tirilla
        </Boton>
      </div>

      {activo && tienePermiso(sesion, 'cartera:pago:anular') && (
        <div>
          <Anular texto="Anular recibo" ayuda="Las facturas vuelven a deber lo que pagó este recibo y el dinero sale de la caja o banco." cargando={anular.isPending} error={anular.error} onAnular={(motivo) => anular.mutate(motivo)} />
        </div>
      )}
    </div>
  )
}
