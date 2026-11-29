import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import SelectorBodega from '../inventario/SelectorBodega'
import BuscadorProveedor from '../productos/BuscadorProveedor'
import SugerenciasReposicion from './SugerenciasReposicion'
import { hoy } from '../ventas/textos'
import { productosApi } from '../productos/api'
import { comprasApi } from './api'
import { totales } from './calculos'
import { nuevaLinea } from './lineaCompra'
import ProductosCompra from './ProductosCompra'
import TotalesCompra from './TotalesCompra'

const CLASE = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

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

// Orden de compra nueva o corregida: lo que se le pide al proveedor. No mueve inventario ni dinero.
export default function FormularioOrden() {
  const { codigo } = useParams()
  const impuestos = useQuery({ queryKey: ['impuestos'], queryFn: productosApi.impuestos, staleTime: 5 * 60 * 1000 })
  const orden = useQuery({ queryKey: ['orden', codigo], queryFn: () => comprasApi.orden(codigo), enabled: Boolean(codigo) })
  if (impuestos.isPending || (codigo && orden.isPending)) {
    return <Cargando />
  }
  if (orden.isError) {
    return <Alerta>{orden.error.message}</Alerta>
  }
  return <Formulario impuestos={impuestos.data || []} anterior={codigo ? orden.data : null} />
}

function Formulario({ impuestos, anterior }) {
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const [parametros] = useSearchParams()
  const tipo = anterior ? anterior.tipo : parametros.get('tipo') === 'REPOSICION' ? 'REPOSICION' : 'COMPRA'
  const [proveedor, setProveedor] = useState(anterior && anterior.proveedorCodigo ? { codigo: anterior.proveedorCodigo, nombre: anterior.proveedor, documento: anterior.proveedorDocumento } : null)
  const [datos, setDatos] = useState({
    entrega: anterior ? anterior.entrega || '' : hoy(),
    bodega: anterior ? anterior.bodegaCodigo || '' : '',
    condiciones: anterior ? anterior.condiciones || '' : '',
    observaciones: anterior ? anterior.observaciones || '' : '',
  })
  const [lineas, setLineas] = useState([])
  const [cargando, setCargando] = useState(Boolean(anterior))
  const [errorCarga, setErrorCarga] = useState(null)
  const cargado = useRef(false)
  const suma = totales(lineas, [], impuestos)

  // Al corregir, cada linea vuelve con su producto para poder cambiar la presentacion
  useEffect(() => {
    if (!anterior || cargado.current) {
      return
    }
    cargado.current = true
    async function cargar() {
      const nuevas = []
      for (const l of anterior.lineas) {
        const linea = await nuevaLinea(consultas, l.item, { codigo: anterior.proveedorCodigo })
        const elegida = linea.presentaciones.find((p) => p.unidad === l.presentacion)
        nuevas.push({ ...linea, presentacion: l.presentacion || '', factor: elegida ? Number(elegida.factor) : 1, cantidad: String(Number(l.cantidad)), costo: String(Number(l.costo)) })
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
        tipo,
        proveedor: proveedor ? proveedor.codigo : null,
        entrega: datos.entrega || null,
        bodega: datos.bodega || null,
        condiciones: datos.condiciones,
        observaciones: datos.observaciones,
        lineas: lineas.map((l) => ({ item: l.item, presentacion: l.presentacion || null, cantidad: Number(l.cantidad), costo: l.costo === '' ? null : Number(l.costo) })),
      }
      return anterior ? comprasApi.corregirOrden(anterior.codigo, cuerpo) : comprasApi.registrarOrden(cuerpo)
    },
    onSuccess: (o) => {
      consultas.invalidateQueries({ queryKey: ['ordenes'] })
      consultas.setQueryData(['orden', o.codigo], o)
      navegar('/compras/ordenes/' + o.codigo, { replace: true })
    },
  })

  if (cargando) {
    return <Cargando />
  }
  const incompleta = lineas.length === 0 || lineas.some((l) => !(Number(l.cantidad) > 0))

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to={anterior ? '/compras/ordenes/' + anterior.codigo : '/compras?ver=ordenes'} className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      {anterior && <Alerta tipo="info">Corrige la orden {anterior.numero}. Conserva su número.</Alerta>}
      {tipo === 'REPOSICION' && !anterior && <Alerta tipo="info">Orden de reposición: para los materiales que siempre se necesitan y hacen parte del inventario.</Alerta>}
      {errorCarga && <Alerta>{errorCarga.message}</Alerta>}

      <Seccion titulo="Proveedor">
        {proveedor ? (
          <div className="flex items-center justify-between gap-3 border border-borde px-3 py-2">
            <div>
              <p className="text-sm font-medium">{proveedor.nombre}</p>
              {proveedor.documento && <p className="text-xs text-suave">{proveedor.documento}</p>}
            </div>
            <button type="button" onClick={() => setProveedor(null)} className="text-xs text-marca hover:underline">
              Quitar
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <BuscadorProveedor excluir={[]} onElegir={setProveedor} />
            <p className="text-xs text-suave">Opcional. Sin proveedor la orden sirve como lista de lo que se piensa comprar; el proveedor se elige al registrar la compra.</p>
          </div>
        )}
      </Seccion>

      {tipo === 'REPOSICION' && (
        <Seccion titulo="Lo que se está agotando" ayuda="Materiales que siempre se necesitan y están en el mínimo o por debajo.">
          <SugerenciasReposicion proveedor={proveedor} yaEstan={lineas.map((l) => l.item)} onAgregar={(nuevas) => setLineas([...lineas, ...nuevas])} />
        </Seccion>
      )}

      <Seccion titulo="Entrega">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Fecha de entrega
            <input type="date" value={datos.entrega} onChange={(e) => setDatos({ ...datos, entrega: e.target.value })} className={CLASE} />
          </label>
          <SelectorBodega id="bodega-orden" etiqueta="Bodega donde llega" valor={datos.bodega} onCambiar={(b) => setDatos({ ...datos, bodega: b })} />
        </div>
      </Seccion>

      <Seccion titulo="Productos" ayuda="El costo sugerido es el último que cobró este proveedor.">
        <ProductosCompra lineas={lineas} proveedor={proveedor} onCambiar={setLineas} />
        <TotalesCompra subtotal={suma.subtotal} impuesto={suma.impuesto} total={suma.total} />
      </Seccion>

      <Seccion titulo="Condiciones y observaciones">
        <textarea value={datos.condiciones} onChange={(e) => setDatos({ ...datos, condiciones: e.target.value })} maxLength={1000} rows={2} placeholder="Ej. Pago a 30 días. Entregar en horario de 8 a 12." className={CLASE} />
        <textarea value={datos.observaciones} onChange={(e) => setDatos({ ...datos, observaciones: e.target.value })} maxLength={1000} rows={2} placeholder="Observaciones" className={CLASE} />
      </Seccion>

      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      <div>
        <Boton icono="bi-check-lg" cargando={guardar.isPending} disabled={incompleta} onClick={() => guardar.mutate()}>
          {anterior ? 'Guardar corrección' : 'Registrar orden de compra'}
        </Boton>
      </div>
    </div>
  )
}
