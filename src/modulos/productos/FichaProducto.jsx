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
    <div className="flex max-w-5xl flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link to="/productos" className="flex items-center gap-1 self-start text-sm text-suave hover:text-marca">
          <i className="ph-light ph-arrow-left" /> Productos
        </Link>
        <div>
          <h1 className="text-2xl font-semibold">{producto.nombre}</h1>
          <p className="mt-1 text-sm text-suave">
            {nombreTipo(producto.tipo)} · {producto.sku} · se mide en {producto.unidadSimbolo}
            {!producto.activo && ' · inactivo'}
          </p>
        </div>
      </div>
      {creado && !activa && <Alerta tipo="exito">Producto creado</Alerta>}
      <TableroProducto producto={producto} secciones={secciones} activa={activa} onElegir={(id) => setParametros(id ? { ver: id } : {}, { replace: true })} />
      {!activa && <ResumenProducto producto={producto} impuestos={impuestos} avance={avance} onCompletar={(id) => setParametros({ ver: id }, { replace: true })} />}
      {activa && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-lg font-semibold">
              <i className={'ph-light text-2xl text-marca ' + secciones.find((s) => s.id === activa).icono} />
              {secciones.find((s) => s.id === activa).texto}
            </p>
            <button type="button" onClick={() => setParametros({}, { replace: true })} className="flex items-center gap-1 text-sm text-suave hover:text-marca">
              <i className="ph-light ph-x" /> Cerrar
            </button>
          </div>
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
