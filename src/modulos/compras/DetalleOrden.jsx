import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { cantidad, fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import Anular from '../inventario/Anular'
import Dato from '../inventario/Dato'
import { abrirImpresion } from '../ventas/imprimir'
import { comprasApi } from './api'
import { ESTADO_ORDEN, ESTADO_RECEPCION, estadoCompra } from './textos'

export default function DetalleOrden() {
  const { codigo } = useParams()
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const orden = useQuery({ queryKey: ['orden', codigo], queryFn: () => comprasApi.orden(codigo) })
  const anular = useMutation({
    mutationFn: (motivo) => comprasApi.anularOrden(codigo, motivo),
    onSuccess: (datos) => {
      consultas.setQueryData(['orden', codigo], datos)
      consultas.invalidateQueries({ queryKey: ['ordenes'] })
    },
  })

  if (orden.isPending) {
    return <Cargando />
  }
  if (orden.isError) {
    return <Alerta>{orden.error.message}</Alerta>
  }
  const o = orden.data
  const gestiona = tienePermiso(sesion, 'compras:compra:gestionar')
  const pendiente = o.estado === 'EMITIDA' || o.estado === 'PARCIAL'
  const corregible = o.estado === 'EMITIDA' && o.compras.length === 0

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to="/compras?ver=ordenes" className="text-sm text-morado hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      <section className="grid grid-cols-2 gap-4 border border-azul/10 bg-blanco p-4 md:grid-cols-4">
        <Dato etiqueta="Orden de compra" valor={o.numero + (o.revision > 1 ? ' (versión ' + o.revision + ')' : '')} />
        <Dato etiqueta={o.tipo === 'REPOSICION' ? 'Reposición · proveedor' : 'Proveedor'} valor={o.proveedor || 'Sin proveedor'} />
        <Dato etiqueta="Fecha" valor={fecha(o.fecha)} />
        <Dato etiqueta="Entrega" valor={o.entrega ? fecha(o.entrega) : 'Sin fecha'} />
        {o.bodega && <Dato etiqueta="Llega a" valor={o.bodega} />}
        <Dato etiqueta="Estado" valor={ESTADO_ORDEN[o.estado]} />
        <Dato etiqueta="Total" valor={pesos(o.total)} />
        {o.condiciones && <Dato etiqueta="Condiciones" valor={o.condiciones} />}
        {o.observaciones && <Dato etiqueta="Observaciones" valor={o.observaciones} />}
        {o.motivoAnulacion && <Dato etiqueta="Motivo de la anulación" valor={o.motivoAnulacion} />}
      </section>

      <section className="overflow-x-auto border border-azul/10 bg-blanco">
        <table className="w-full text-sm">
          <thead className="bg-azul/5 text-left text-negro/55">
            <tr>
              <th className="px-3 py-2 font-medium">Producto</th>
              <th className="px-3 py-2 text-right font-medium">Pedido</th>
              <th className="px-3 py-2 text-right font-medium">Comprado</th>
              <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">Costo</th>
              <th className="px-3 py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-azul/10">
            {o.lineas.map((l) => (
              <tr key={l.orden}>
                <td className="px-3 py-2">{l.descripcion}</td>
                <td className="px-3 py-2 text-right whitespace-nowrap">
                  {cantidad(l.cantidad)} <span className="text-xs text-negro/55">{l.unidad.toLowerCase()}</span>
                </td>
                <td className={'px-3 py-2 text-right ' + (Number(l.comprada) < Number(l.cantidad) && o.estado !== 'ANULADA' ? 'font-semibold text-morado' : '')}>{cantidad(l.comprada)}</td>
                <td className="hidden px-3 py-2 text-right sm:table-cell">{pesos(l.costo)}</td>
                <td className="px-3 py-2 text-right">{pesos(l.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {o.compras.length > 0 && (
        <section className="flex flex-col gap-2 border border-azul/10 bg-blanco p-4">
          <p className="font-semibold">Compras de esta orden</p>
          <ul className="divide-y divide-azul/10 text-sm">
            {o.compras.map((c) => (
              <li key={c.codigo} className="flex flex-wrap justify-between gap-3 py-2">
                <Link to={'/compras/' + c.codigo} className="text-morado hover:underline">
                  {c.numero} · {fecha(c.fecha)}
                </Link>
                <span>
                  {pesos(c.total)}
                  <span className="ml-2 text-xs text-negro/55">
                    {estadoCompra(c)} · {c.estado === 'CONFIRMADA' ? ESTADO_RECEPCION[c.estadoRecepcion] : ''}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        <Boton icono="bi-printer" onClick={() => abrirImpresion('orden', o.codigo, 'CARTA')}>
          Imprimir o PDF
        </Boton>
        {pendiente && gestiona && (
          <Boton variante="secundario" icono="bi-cart3" onClick={() => navegar('/compras/nueva?orden=' + o.codigo)}>
            Registrar la compra
          </Boton>
        )}
        {corregible && gestiona && (
          <Boton variante="secundario" icono="bi-pencil" onClick={() => navegar('/compras/ordenes/' + o.codigo + '/corregir')}>
            Corregir
          </Boton>
        )}
      </div>
      {corregible && gestiona && (
        <div>
          <Anular texto="Anular orden" cargando={anular.isPending} error={anular.error} onAnular={(motivo) => anular.mutate(motivo)} />
        </div>
      )}
    </div>
  )
}
