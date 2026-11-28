import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import Anular from '../inventario/Anular'
import Dato from '../inventario/Dato'
import { comprasApi } from './api'
import CruzarSaldoFavor from './CruzarSaldoFavor'
import CuentasCompra from './CuentasCompra'
import DevolverCompra from './DevolverCompra'
import LineasDetalleCompra from './LineasDetalleCompra'
import PagosDetalleCompra from './PagosDetalleCompra'
import RecepcionCompra from './RecepcionCompra'
import { ESTADO_RECEPCION, FORMA_PAGO, estadoCompra } from './textos'

export default function DetalleCompra() {
  const { codigo } = useParams()
  const { data: sesion } = useSesion()
  const consultas = useQueryClient()
  const compra = useQuery({ queryKey: ['compra', codigo], queryFn: () => comprasApi.obtener(codigo) })
  const actualizar = (datos) => {
    consultas.setQueryData(['compra', codigo], datos)
    consultas.invalidateQueries({ queryKey: ['compras'] })
    consultas.invalidateQueries({ queryKey: ['existencias'] })
    consultas.invalidateQueries({ queryKey: ['cajas'] })
    consultas.invalidateQueries({ queryKey: ['ordenes'] })
    consultas.invalidateQueries({ queryKey: ['orden'] })
  }
  const anular = useMutation({ mutationFn: (motivo) => comprasApi.anular(codigo, motivo), onSuccess: actualizar })

  if (compra.isPending) {
    return <Cargando />
  }
  if (compra.isError) {
    return <Alerta>{compra.error.message}</Alerta>
  }
  const c = compra.data
  const vigente = c.estado === 'CONFIRMADA'
  const conProductos = c.lineas.some((l) => l.item)

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to="/compras" className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      <section className="grid grid-cols-2 gap-4 border border-borde bg-superficie p-4 md:grid-cols-4">
        <Dato etiqueta="Compra" valor={c.numero} />
        <Dato etiqueta="Proveedor" valor={c.proveedor} />
        <Dato etiqueta="Factura del proveedor" valor={c.facturaProveedor || 'Sin número'} />
        <Dato etiqueta="Fecha" valor={fecha(c.fecha)} />
        <Dato etiqueta="Forma de pago" valor={FORMA_PAGO[c.formaPago] + (c.vencimiento ? ', vence ' + fecha(c.vencimiento) : '')} />
        {c.bodega && <Dato etiqueta="Bodega" valor={c.bodega} />}
        <Dato etiqueta="Estado" valor={estadoCompra(c)} />
        <Dato etiqueta="Debe" valor={pesos(c.saldo)} />
        {c.estado === 'CONFIRMADA' && c.estadoRecepcion !== 'NO_APLICA' && <Dato etiqueta="Mercancía" valor={ESTADO_RECEPCION[c.estadoRecepcion]} />}
        {c.ordenCodigo && (
          <div>
            <p className="text-xs text-suave">Orden de compra</p>
            <Link to={'/compras/ordenes/' + c.ordenCodigo} className="text-sm font-medium text-marca hover:underline">
              {c.ordenNumero}
            </Link>
          </div>
        )}
        {c.observaciones && <Dato etiqueta="Observaciones" valor={c.observaciones} />}
        {c.motivoAnulacion && <Dato etiqueta="Motivo de la anulación" valor={c.motivoAnulacion} />}
      </section>

      <LineasDetalleCompra compra={c} />
      <RecepcionCompra compra={c} bodegaInicial="" puedeRecibir={tienePermiso(sesion, 'compras:compra:gestionar') || tienePermiso(sesion, 'inventario:recepcion:gestionar')} onListo={actualizar} />
      <PagosDetalleCompra pagos={c.pagos} devoluciones={c.devoluciones} />
      <CuentasCompra cuentas={c.cuentas} />

      {vigente && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {c.saldo > 0 && !c.proveedorGeneral && tienePermiso(sesion, 'compras:pago:gestionar') && (
              <Link to={'/compras/proveedores/' + c.proveedorCodigo} className="inline-flex items-center gap-2 bg-marca px-4 py-2 text-sm font-medium text-sobre-marca hover:bg-marca-hover">
                <i className="bi bi-cash" /> Pagar
              </Link>
            )}
          </div>
          {c.saldo > 0 && !c.proveedorGeneral && tienePermiso(sesion, 'compras:pago:gestionar') && <CruzarSaldoFavor compra={c} onListo={actualizar} />}
          {conProductos && tienePermiso(sesion, 'compras:compra:gestionar') && <DevolverCompra compra={c} onListo={actualizar} />}
          {tienePermiso(sesion, 'compras:compra:anular') && (
            <div>
              <Anular texto="Anular compra" ayuda="Los pagos de esta compra se anulan (el dinero vuelve a la caja o banco) y la mercancía sale del inventario." cargando={anular.isPending} error={anular.error} onAnular={(motivo) => anular.mutate(motivo)} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
