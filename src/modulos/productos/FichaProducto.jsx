import { Link, useLocation, useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import { tienePermiso, useSesion } from '../auth/useSesion'
import ComprasProducto from '../compras/ComprasProducto'
import { useAvanceProducto } from './avanceProducto'
import CobroProducto from './CobroProducto'
import EditorReceta from './EditorReceta'
import FormularioProductoCampos from './FormularioProductoCampos'
import ProveedoresProducto from './ProveedoresProducto'
import TableroProducto from './TableroProducto'
import UnidadesBodega from './UnidadesBodega'
import { nombreTipo } from './tipos'
import ResumenProducto from './ResumenProducto'

const PARTES_FORMULARIO = ['datos', 'presentaciones', 'clasificacion', 'barras']

// Todo lo de un producto en un tablero: cada parte se abre y se completa cuando se quiera
export default function FichaProducto({ producto, impuestos }) {
  const { data: sesion } = useSesion()
  const ubicacion = useLocation()
  const [parametros, setParametros] = useSearchParams()
  const avance = useAvanceProducto(producto, sesion)
  const secciones = avance.secciones
  const pedida = parametros.get('ver')
  const activa = secciones.some((s) => s.id === pedida) ? pedida : null
  const gestiona = tienePermiso(sesion, 'productos:item:gestionar')
  const creado = ubicacion.state && ubicacion.state.creado

  return (
    <div className="flex max-w-5xl flex-col gap-3">
      <Link to="/productos" className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      <p className="text-lg font-semibold">
        {producto.nombre}
        <span className="ml-2 text-sm font-normal text-suave">
          {nombreTipo(producto.tipo)} · {producto.sku}
          {!producto.activo && ' · inactivo'}
        </span>
      </p>
      {creado && !activa && <Alerta tipo="exito">Producto creado</Alerta>}
      <TableroProducto secciones={secciones} activa={activa} onElegir={(id) => setParametros(id ? { ver: id } : {}, { replace: true })} />
      {!activa && <ResumenProducto producto={producto} impuestos={impuestos} avance={avance} onCompletar={(id) => setParametros({ ver: id }, { replace: true })} />}
      {activa && (
        <div className="mt-2 flex flex-col gap-3">
          <p className="font-semibold">{secciones.find((s) => s.id === activa).texto}</p>
          {PARTES_FORMULARIO.includes(activa) && <FormularioProductoCampos key={activa} producto={producto} impuestos={impuestos} seccion={activa} />}
          {activa === 'cobro' && <CobroProducto producto={producto} impuestos={impuestos} editable={gestiona} />}
          {activa === 'receta' && <EditorReceta producto={producto} editable={tienePermiso(sesion, 'productos:receta:gestionar')} />}
          {activa === 'bodega' && <UnidadesBodega producto={producto} />}
          {activa === 'proveedores' && <ProveedoresProducto producto={producto} editable={gestiona} />}
          {activa === 'compras' && <ComprasProducto producto={producto} />}
        </div>
      )}
    </div>
  )
}
