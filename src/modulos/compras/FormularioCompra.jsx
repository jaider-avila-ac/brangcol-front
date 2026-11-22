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
import { nuevaLinea } from './lineaCompra'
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
  const bodegas = useBodegas()
  const impuestos = useQuery({ queryKey: ['impuestos'], queryFn: productosApi.impuestos, staleTime: 5 * 60 * 1000 })
  if (bodegas.isPending || impuestos.isPending) {
    return <Cargando />
  }
  const principal = (bodegas.data || []).find((b) => b.predeterminada)
  return <Formulario bodegaInicial={principal ? principal.codigo : ''} impuestos={impuestos.data || []} />
}

function Seccion({ titulo, ayuda, children }) {
  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <div>
        <p className="font-semibold">{titulo}</p>
        {ayuda && <p className="text-xs text-suave">{ayuda}</p>}
      </div>
      {children}
    </section>
  )
}

function Formulario({ bodegaInicial, impuestos }) {
  const { data: sesion } = useSesion()
  const [parametros] = useSearchParams()
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const [datos, setDatos] = useState({ proveedor: null, factura: '', fecha: hoy(), vencimiento: '', bodega: bodegaInicial, formaPago: 'CONTADO', observaciones: '' })
  const [productos, setProductos] = useState([])
  const [gastos, setGastos] = useState([])
  const [pago, setPago] = useState({ cuenta: '', medio: '', referencia: '', abono: '' })
  const [errorInicial, setErrorInicial] = useState(null)
  const cargado = useRef(false)
  const credito = datos.formaPago === 'CREDITO'
  const suma = totales(productos, gastos, impuestos)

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
    mutationFn: () => comprasApi.registrar(compraAPeticion(datos, productos, gastos, pago)),
    onSuccess: (compra) => {
      consultas.invalidateQueries({ queryKey: ['compras'] })
      consultas.invalidateQueries({ queryKey: ['existencias'] })
      consultas.invalidateQueries({ queryKey: ['productos'] })
      consultas.invalidateQueries({ queryKey: ['producto'] })
      consultas.invalidateQueries({ queryKey: ['cajas'] })
      navegar('/compras/' + compra.codigo, { replace: true })
    },
  })

  const sinLineas = productos.length === 0 && gastos.length === 0
  const faltaProveedor = credito && !datos.proveedor

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to="/compras" className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      {errorInicial && <Alerta>{errorInicial.message}</Alerta>}

      <Seccion titulo="Proveedor">
        <ProveedorCompra proveedor={datos.proveedor} credito={credito} onCambiar={(p) => setDatos({ ...datos, proveedor: p })} />
      </Seccion>

      <Seccion titulo="Datos de la compra">
        <DatosCompra datos={datos} onCambiar={setDatos} conProductos={productos.length > 0} />
      </Seccion>

      <Seccion titulo="Mercancía" ayuda="Entra al inventario de la bodega y actualiza el costo de cada producto.">
        <ProductosCompra lineas={productos} proveedor={datos.proveedor} onCambiar={setProductos} />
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
            <input type="number" min="0" step="any" value={pago.abono} onChange={(e) => setPago({ ...pago, abono: e.target.value })} placeholder="0" className="border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca" />
          </label>
        )}
        {(!credito || Number(pago.abono) > 0) && <SalidaDinero valor={pago} onCambiar={setPago} />}
        <TotalesCompra subtotal={suma.subtotal} impuesto={suma.impuesto} total={suma.total} />
      </Seccion>

      <Seccion titulo="Observaciones">
        <textarea value={datos.observaciones} onChange={(e) => setDatos({ ...datos, observaciones: e.target.value })} maxLength={1000} rows={2} className="border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca" />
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
