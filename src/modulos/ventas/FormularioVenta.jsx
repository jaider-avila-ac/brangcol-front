import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import SelectorBodega from '../inventario/SelectorBodega'
import { useBodegas } from '../inventario/useBodegas'
import { productosApi } from '../productos/api'
import { cotizacionesApi, ventasApi } from './api'
import { numero, resolverPagos, sumaPagos, totales } from './calculos'
import ClienteVenta from './ClienteVenta'
import LineasVenta from './LineasVenta'
import { lineaDeCotizacion } from './lineaVenta'
import { pagoInicial } from './pagos'
import PagosVenta from './PagosVenta'
import { autorizacionDe, lineasAPeticion, pagosAPeticion } from './peticion'
import Seccion from './Seccion'
import SelectorVendedor from './SelectorVendedor'
import TotalesVenta from './TotalesVenta'

const CLASE = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

export default function FormularioVenta() {
  const [parametros] = useSearchParams()
  const codigoCotizacion = parametros.get('cotizacion')
  const bodegas = useBodegas()
  const impuestos = useQuery({ queryKey: ['impuestos'], queryFn: productosApi.impuestos, staleTime: 5 * 60 * 1000 })
  const cotizacion = useQuery({
    queryKey: ['cotizacion', codigoCotizacion],
    queryFn: () => cotizacionesApi.obtener(codigoCotizacion),
    enabled: Boolean(codigoCotizacion),
  })
  if (bodegas.isPending || impuestos.isPending || (codigoCotizacion && cotizacion.isPending)) {
    return <Cargando />
  }
  if (cotizacion.isError) {
    return <Alerta>{cotizacion.error.message}</Alerta>
  }
  const principal = (bodegas.data || []).find((b) => b.predeterminada)
  return <Formulario bodegaInicial={principal ? principal.codigo : ''} impuestos={impuestos.data || []} cotizacion={cotizacion.data} />
}

function lineasPendientes(cotizacion) {
  const lineas = []
  if (!cotizacion) {
    return lineas
  }
  for (const l of cotizacion.lineas) {
    if (Number(l.cantidad) > Number(l.facturada)) {
      lineas.push(lineaDeCotizacion(l))
    }
  }
  return lineas
}

function Formulario({ bodegaInicial, impuestos, cotizacion }) {
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const [cliente, setCliente] = useState(
    cotizacion ? { codigo: cotizacion.clienteCodigo, nombre: cotizacion.cliente, documento: cotizacion.clienteDocumento } : null,
  )
  const [datos, setDatos] = useState({ formaPago: 'CONTADO', vencimiento: '', bodega: bodegaInicial, vendedor: cotizacion ? cotizacion.vendedorCodigo || '' : '', observaciones: '' })
  const [lineas, setLineas] = useState(() => lineasPendientes(cotizacion))
  const [pagos, setPagos] = useState(() => [pagoInicial()])
  const credito = datos.formaPago === 'CREDITO'
  const suma = totales(lineas)
  const pagosFinales = credito ? pagos : resolverPagos(pagos, suma.total)
  const pagado = sumaPagos(pagosFinales)

  function cambiarForma(forma) {
    setDatos({ ...datos, formaPago: forma })
    setPagos([{ ...pagoInicial(consultas.getQueryData(['medios'])), resto: forma === 'CONTADO' }])
  }

  const registrar = useMutation({
    mutationFn: () =>
      ventasApi.registrar({
        clase: 'FACTURA',
        cliente: cliente ? cliente.codigo : null,
        formaPago: datos.formaPago,
        vencimiento: credito && datos.vencimiento ? datos.vencimiento : null,
        bodega: datos.bodega || null,
        vendedor: datos.vendedor || null,
        cotizacion: cotizacion ? cotizacion.codigo : null,
        observaciones: datos.observaciones,
        lineas: lineasAPeticion(lineas),
        autorizacion: autorizacionDe(lineas),
        pagos: pagosAPeticion(pagosFinales),
      }),
    onSuccess: (venta) => {
      consultas.invalidateQueries({ queryKey: ['ventas'] })
      consultas.invalidateQueries({ queryKey: ['cotizaciones'] })
      consultas.invalidateQueries({ queryKey: ['cotizacion'] })
      consultas.invalidateQueries({ queryKey: ['productos'] })
      consultas.invalidateQueries({ queryKey: ['existencias'] })
      consultas.invalidateQueries({ queryKey: ['cajas'] })
      navegar('/ventas/' + venta.codigo, { replace: true })
    },
  })

  const incompletas = lineas.some((l) => numero(l.cantidad) <= 0 || (l.libre && (!l.nombre.trim() || l.precio === '')) || (l.maximo !== undefined && numero(l.cantidad) > l.maximo))
  const pagoMal = credito ? pagado > suma.total : Math.abs(pagado - suma.total) >= 0.01
  const bloqueado = lineas.length === 0 || incompletas || pagoMal || (credito && !cliente)

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to={cotizacion ? '/cotizaciones/' + cotizacion.codigo : '/ventas'} className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      {cotizacion && <Alerta tipo="info">Se factura la cotización {cotizacion.numero}. Puede facturar solo una parte y cambiar los precios.</Alerta>}

      <Seccion titulo="Cliente">
        <ClienteVenta cliente={cliente} credito={credito} onCambiar={setCliente} />
      </Seccion>

      <Seccion titulo="Datos de la venta">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Forma de pago
            <select value={datos.formaPago} onChange={(e) => cambiarForma(e.target.value)} className={CLASE}>
              <option value="CONTADO">De contado</option>
              <option value="CREDITO">A crédito</option>
            </select>
          </label>
          {credito && (
            <label className="flex flex-col gap-1 text-sm font-medium">
              Vence
              <input type="date" value={datos.vencimiento} onChange={(e) => setDatos({ ...datos, vencimiento: e.target.value })} className={CLASE} />
              <span className="text-xs font-normal text-suave">Vacío: según el plazo del cliente</span>
            </label>
          )}
          <SelectorBodega id="bodega-venta" etiqueta="Sale de la bodega" valor={datos.bodega} onCambiar={(b) => setDatos({ ...datos, bodega: b })} />
          <SelectorVendedor valor={datos.vendedor} onCambiar={(v) => setDatos({ ...datos, vendedor: v })} />
        </div>
      </Seccion>

      <Seccion titulo="Productos y servicios" ayuda="El precio sale del catálogo; puede cambiarlo o dar descuento.">
        <LineasVenta lineas={lineas} impuestos={impuestos} onCambiar={setLineas} />
        <div className="ml-auto w-full max-w-xs">
          <TotalesVenta suma={suma} />
        </div>
      </Seccion>

      <Seccion titulo={credito ? 'Abono' : 'Pago'} ayuda={credito ? 'Opcional. Lo que no pague queda por cobrar.' : 'De contado se paga todo al registrar la venta.'}>
        <PagosVenta pagos={pagos} total={suma.total} exacto={!credito} conCuenta onCambiar={setPagos} />
      </Seccion>

      <Seccion titulo="Observaciones">
        <textarea value={datos.observaciones} onChange={(e) => setDatos({ ...datos, observaciones: e.target.value })} maxLength={1000} rows={2} className={CLASE} />
      </Seccion>

      {registrar.isError && <Alerta>{registrar.error.message}</Alerta>}
      <div>
        <Boton icono="bi-check-lg" cargando={registrar.isPending} disabled={bloqueado} onClick={() => registrar.mutate()}>
          Registrar factura
        </Boton>
      </div>
    </div>
  )
}
