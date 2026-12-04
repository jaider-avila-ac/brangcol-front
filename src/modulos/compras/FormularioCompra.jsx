import CampoDinero from '../../components/ui/CampoDinero'
import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { useBodegas } from '../inventario/useBodegas'
import { productosApi } from '../productos/api'
import { comprasApi } from './api'
import { totales } from './calculos'
import DatosCompra from './DatosCompra'
import GastosCompra from './GastosCompra'
import Casilla from '../../components/ui/Casilla'
import { lineaDeOrden, nuevaLinea } from './lineaCompra'
import { compraAPeticion } from './peticion'
import PreciosVentaCompra from './PreciosVentaCompra'
import ProductosCompra from './ProductosCompra'
import ProveedorCompra from './ProveedorCompra'
import SalidaDinero from './SalidaDinero'
import TotalesCompra from './TotalesCompra'

function hoy() {
  const fecha = new Date()
  fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset())
  return fecha.toISOString().substring(0, 10)
}

export default function FormularioCompra() {
  const [parametros] = useSearchParams()
  const codigoOrden = parametros.get('orden')
  const bodegas = useBodegas()
  const impuestos = useQuery({ queryKey: ['impuestos'], queryFn: productosApi.impuestos, staleTime: 5 * 60 * 1000 })
  const orden = useQuery({ queryKey: ['orden', codigoOrden], queryFn: () => comprasApi.orden(codigoOrden), enabled: Boolean(codigoOrden) })
  if (bodegas.isPending || impuestos.isPending || (codigoOrden && orden.isPending)) {
    return <Cargando />
  }
  if (orden.isError) {
    return <Alerta>{orden.error.message}</Alerta>
  }
  const principal = (bodegas.data || []).find((b) => b.predeterminada)
  return <Formulario bodegaInicial={principal ? principal.codigo : ''} impuestos={impuestos.data || []} orden={orden.data} />
}

function Seccion({ titulo, ayuda, children }) {
  return (
    <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
      <div>
        <p className="font-semibold">{titulo}</p>
        {ayuda && <p className="text-xs text-negro/55">{ayuda}</p>}
      </div>
      {children}
    </section>
  )
}

function Formulario({ bodegaInicial, impuestos, orden }) {
  const { data: sesion } = useSesion()
  const [parametros] = useSearchParams()
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const [datos, setDatos] = useState(() => ({
    proveedor: orden && orden.proveedorCodigo ? { codigo: orden.proveedorCodigo, nombre: orden.proveedor, documento: orden.proveedorDocumento } : null,
    factura: '',
    fecha: hoy(),
    vencimiento: '',
    bodega: orden && orden.bodegaCodigo ? orden.bodegaCodigo : bodegaInicial,
    formaPago: orden ? 'CREDITO' : 'CONTADO',
    observaciones: '',
    recibida: Boolean(parametros.get('producto')),
  }))
  const [productos, setProductos] = useState([])
  const [gastos, setGastos] = useState([])
  const [pago, setPago] = useState({ cuenta: '', medio: '', referencia: '', abono: '' })
  const [errorInicial, setErrorInicial] = useState(null)
  const cargado = useRef(false)
  const credito = datos.formaPago === 'CREDITO'
  const suma = totales(productos, gastos, impuestos)

  // Viene de una orden de compra: lo que falta por comprar queda en la compra
  useEffect(() => {
    if (!orden || cargado.current) {
      return
    }
    cargado.current = true
    async function cargar() {
      const lineas = []
      for (const l of orden.lineas) {
        if (Number(l.cantidad) > Number(l.comprada)) {
          lineas.push(await lineaDeOrden(consultas, l, { codigo: orden.proveedorCodigo }))
        }
      }
      setProductos(lineas)
    }
    cargar().catch((e) => setErrorInicial(e))
  }, [orden, consultas])

  // Viene desde el catalogo ("Las compré"): el producto ya queda en la compra
  useEffect(() => {
    const producto = parametros.get('producto')
    if (!producto || cargado.current) {
      return
    }
    cargado.current = true
    nuevaLinea(consultas, producto, null)
      .then((linea) => setProductos([linea]))
      .catch((e) => setErrorInicial(e))
  }, [parametros, consultas])

  const registrar = useMutation({
    mutationFn: () => comprasApi.registrar(compraAPeticion(datos, productos, gastos, pago, orden)),
    onSuccess: (compra) => {
      consultas.invalidateQueries({ queryKey: ['compras'] })
      consultas.invalidateQueries({ queryKey: ['existencias'] })
      consultas.invalidateQueries({ queryKey: ['productos'] })
      consultas.invalidateQueries({ queryKey: ['producto'] })
      consultas.invalidateQueries({ queryKey: ['cajas'] })
      consultas.invalidateQueries({ queryKey: ['ordenes'] })
      consultas.invalidateQueries({ queryKey: ['orden'] })
      navegar('/compras/' + compra.codigo, { replace: true })
    },
  })

  const sinLineas = productos.length === 0 && gastos.length === 0
  const faltaProveedor = credito && !datos.proveedor

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to="/compras" className="text-sm text-morado hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      {errorInicial && <Alerta>{errorInicial.message}</Alerta>}
      {orden && <Alerta tipo="info">Compra de la orden {orden.numero}. Puede comprar solo una parte y cambiar los costos según la factura del proveedor.</Alerta>}

      <Seccion titulo="Proveedor">
        <ProveedorCompra proveedor={datos.proveedor} credito={credito} onCambiar={(p) => setDatos({ ...datos, proveedor: p })} />
        {orden && (
          <p className="text-xs text-negro/55">{orden.proveedor ? 'La orden dice ' + orden.proveedor + '; si compró a otro, cámbielo.' : 'La orden no tiene proveedor: elija a quién le compró.'}</p>
        )}
      </Seccion>

      <Seccion titulo="Datos de la compra">
        <DatosCompra datos={datos} onCambiar={setDatos} conProductos={productos.length > 0} />
      </Seccion>

      <Seccion titulo="Mercancía" ayuda="Actualiza el costo de cada producto. Entra al inventario cuando llega a la bodega.">
        <ProductosCompra lineas={productos} proveedor={datos.proveedor} onCambiar={setProductos} />
        {productos.length > 0 && (
          <Casilla
            etiqueta="La mercancía ya llegó a la bodega"
            ayuda={datos.recibida ? 'Entra al inventario al registrar la compra.' : 'Queda pendiente por recibir: entra al inventario cuando la reciba desde la compra.'}
            checked={datos.recibida}
            onChange={(e) => setDatos({ ...datos, recibida: e.target.checked })}
          />
        )}
      </Seccion>

      <Seccion titulo="Gastos" ayuda="Servicios, arriendo, transporte u otros gastos de la misma factura.">
        <GastosCompra gastos={gastos} impuestos={impuestos} onCambiar={setGastos} />
      </Seccion>

      {productos.length > 0 && (
        <Seccion titulo="Precios de venta" ayuda="Con el costo nuevo, cuánto gana con el precio actual. Si cambia el precio, las ventas anteriores no cambian.">
          <PreciosVentaCompra lineas={productos} editable={tienePermiso(sesion, 'productos:item:gestionar')} onCambiar={setProductos} />
        </Seccion>
      )}

      <Seccion titulo={credito ? 'Abono inicial' : 'Pago'} ayuda={credito ? 'Opcional. Lo que no abone queda como cuenta por pagar.' : 'De contado se paga todo al registrar la compra.'}>
        {credito && (
          <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
            Valor del abono
            <CampoDinero
              value={pago.abono}
              onChange={(e) => setPago({ ...pago, abono: e.target.value })}
              placeholder="0"
              className="border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado"
            />
          </label>
        )}
        {(!credito || Number(pago.abono) > 0) && <SalidaDinero valor={pago} onCambiar={setPago} />}
        <TotalesCompra subtotal={suma.subtotal} impuesto={suma.impuesto} total={suma.total} />
      </Seccion>

      <Seccion titulo="Observaciones">
        <textarea
          value={datos.observaciones}
          onChange={(e) => setDatos({ ...datos, observaciones: e.target.value })}
          maxLength={1000}
          rows={2}
          className="border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado"
        />
      </Seccion>

      {registrar.isError && <Alerta>{registrar.error.message}</Alerta>}
      <div>
        <Boton icono="bi-check-lg" cargando={registrar.isPending} disabled={sinLineas || faltaProveedor} onClick={() => registrar.mutate()}>
          Registrar compra
        </Boton>
      </div>
    </div>
  )
}
