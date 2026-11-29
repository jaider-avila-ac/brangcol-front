import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import Casilla from '../../components/ui/Casilla'
import { productosApi } from '../productos/api'
import { cotizacionesApi } from './api'
import { numero, totales } from './calculos'
import ClienteVenta from './ClienteVenta'
import LineasVenta from './LineasVenta'
import { lineaDeProducto, lineaParaCorregir } from './lineaVenta'
import { autorizacionDe, lineasAPeticion } from './peticion'
import Seccion from './Seccion'
import SelectorVendedor from './SelectorVendedor'
import TotalesVenta from './TotalesVenta'

const CLASE = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

// Nueva cotizacion o correccion de una ya emitida (la version anterior queda guardada)
export default function FormularioCotizacion() {
  const { codigo } = useParams()
  const impuestos = useQuery({ queryKey: ['impuestos'], queryFn: productosApi.impuestos, staleTime: 5 * 60 * 1000 })
  const cotizacion = useQuery({ queryKey: ['cotizacion', codigo], queryFn: () => cotizacionesApi.obtener(codigo), enabled: Boolean(codigo) })
  if (impuestos.isPending || (codigo && cotizacion.isPending)) {
    return <Cargando />
  }
  if (cotizacion.isError) {
    return <Alerta>{cotizacion.error.message}</Alerta>
  }
  return <Formulario impuestos={impuestos.data || []} anterior={codigo ? cotizacion.data : null} />
}

function Formulario({ impuestos, anterior }) {
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const [cliente, setCliente] = useState(anterior ? { codigo: anterior.clienteCodigo, nombre: anterior.cliente, documento: anterior.clienteDocumento } : null)
  const [datos, setDatos] = useState({
    vigencia: anterior ? String(anterior.vigencia) : '15',
    mostrarTotal: anterior ? anterior.mostrarTotal : true,
    vendedor: anterior ? anterior.vendedorCodigo || '' : '',
    condiciones: anterior ? anterior.condiciones || '' : '',
    observaciones: anterior ? anterior.observaciones || '' : '',
  })
  const [lineas, setLineas] = useState([])
  const [cargando, setCargando] = useState(Boolean(anterior))
  const [errorCarga, setErrorCarga] = useState(null)
  const cargado = useRef(false)
  const suma = totales(lineas)

  // Al corregir, cada linea vuelve con su producto (para poder cambiar la presentacion)
  useEffect(() => {
    if (!anterior || cargado.current) {
      return
    }
    cargado.current = true
    async function cargar() {
      const nuevas = []
      for (const l of anterior.lineas) {
        const producto = l.item ? await lineaDeProducto(consultas, l.item) : null
        nuevas.push(lineaParaCorregir(l, producto))
      }
      setLineas(nuevas)
    }
    cargar()
      .catch((e) => setErrorCarga(e))
      .finally(() => setCargando(false))
  }, [anterior, consultas])

  const guardar = useMutation({
    mutationFn: () => {
      const cuerpo = {
        cliente: cliente ? cliente.codigo : null,
        vendedor: datos.vendedor || null,
        vigencia: numero(datos.vigencia) || 15,
        mostrarTotal: datos.mostrarTotal,
        condiciones: datos.condiciones,
        observaciones: datos.observaciones,
        lineas: lineasAPeticion(lineas),
        autorizacion: autorizacionDe(lineas),
      }
      return anterior ? cotizacionesApi.corregir(anterior.codigo, cuerpo) : cotizacionesApi.registrar(cuerpo)
    },
    onSuccess: (c) => {
      consultas.invalidateQueries({ queryKey: ['cotizaciones'] })
      consultas.setQueryData(['cotizacion', c.codigo], c)
      navegar('/cotizaciones/' + c.codigo, { replace: true })
    },
  })

  if (cargando) {
    return <Cargando />
  }
  const incompletas = lineas.some((l) => numero(l.cantidad) <= 0 || (l.libre && (!l.nombre.trim() || l.precio === '')))

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to={anterior ? '/cotizaciones/' + anterior.codigo : '/cotizaciones'} className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      {anterior && <Alerta tipo="info">Corrige la cotización {anterior.numero}. Conserva su número y la versión anterior queda guardada.</Alerta>}
      {errorCarga && <Alerta>{errorCarga.message}</Alerta>}

      <Seccion titulo="Cliente">
        <ClienteVenta cliente={cliente} credito={false} onCambiar={setCliente} />
      </Seccion>

      <Seccion titulo="Datos de la cotización">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Válida por (días)
            <input type="number" min="1" max="365" value={datos.vigencia} onChange={(e) => setDatos({ ...datos, vigencia: e.target.value })} className={CLASE} />
          </label>
          <SelectorVendedor valor={datos.vendedor} onCambiar={(v) => setDatos({ ...datos, vendedor: v })} />
          <div className="flex items-end pb-2">
            <Casilla etiqueta="Ocultar el total general" ayuda="Para cuando cotiza opciones o materiales distintos: el cliente ve el precio de cada una sin sumarlas" checked={!datos.mostrarTotal} onChange={(e) => setDatos({ ...datos, mostrarTotal: !e.target.checked })} />
          </div>
        </div>
      </Seccion>

      <Seccion titulo="Productos y servicios" ayuda="El precio sale del catálogo; puede cambiarlo o dar descuento.">
        <LineasVenta lineas={lineas} impuestos={impuestos} onCambiar={setLineas} />
        <div className="ml-auto w-full max-w-xs">
          <TotalesVenta suma={suma} />
        </div>
      </Seccion>

      <Seccion titulo="Condiciones y observaciones">
        <textarea value={datos.condiciones} onChange={(e) => setDatos({ ...datos, condiciones: e.target.value })} maxLength={1000} rows={2} placeholder="Ej. Tiempo de entrega 3 días hábiles. Anticipo del 50 %." className={CLASE} />
        <textarea value={datos.observaciones} onChange={(e) => setDatos({ ...datos, observaciones: e.target.value })} maxLength={1000} rows={2} placeholder="Observaciones" className={CLASE} />
      </Seccion>

      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      <div>
        <Boton icono="bi-check-lg" cargando={guardar.isPending} disabled={lineas.length === 0 || incompletas} onClick={() => guardar.mutate()}>
          {anterior ? 'Guardar corrección' : 'Registrar cotización'}
        </Boton>
      </div>
    </div>
  )
}
