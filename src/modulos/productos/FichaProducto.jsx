import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Ventana from '../../components/ui/Ventana'
import { tienePermiso, useSesion } from '../auth/useSesion'
import ComprasProducto from '../compras/ComprasProducto'
import VentanaMaterial from '../inventario/VentanaMaterial'
import { useAvanceProducto } from './avanceProducto'
import AccionesProducto from './AccionesProducto'
import CobroProducto from './CobroProducto'
import EditorReceta from './EditorReceta'
import FormularioProductoCampos from './FormularioProductoCampos'
import ProveedoresProducto from './ProveedoresProducto'
import TableroProducto from './TableroProducto'
import UnidadesBodega from './UnidadesBodega'
import { nombreTipo } from './tipos'
import ResumenProducto from './ResumenProducto'

const PARTES_FORMULARIO = ['datos', 'presentaciones', 'clasificacion', 'barras']

// Tablas con muchas columnas: ventana mas ancha
const ANCHAS = ['receta', 'bodega', 'compras', 'proveedores']

// Todo lo de un producto en un tablero: cada parte se abre en una ventana y se completa cuando se quiera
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
  const seccion = secciones.find((s) => s.id === activa)
  const abrir = (id) => setParametros(id ? { ver: id } : {}, { replace: true })
  const cerrar = () => setParametros({}, { replace: true })
  const [anotando, setAnotando] = useState(false)
  const anota = producto.manejaInventario && tienePermiso(sesion, 'inventario:desperdicio:gestionar')

  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link to="/productos" className="flex items-center gap-1 self-start text-sm text-negro/55 hover:text-morado">
          <i className="ph-light ph-arrow-left" /> Productos
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">{producto.nombre}</h1>
            <p className="mt-1 text-sm text-negro/55">
              {nombreTipo(producto.tipo)} · {producto.sku} · se mide en {producto.unidadSimbolo}
              {!producto.activo && ' · inactivo'}
            </p>
          </div>
          {(gestiona || anota || tienePermiso(sesion, 'compras:compra:consultar')) && (
            <div className="flex flex-wrap items-center gap-4">
              {anota && (
                <button type="button" onClick={() => setAnotando(true)} className="flex items-center gap-1 text-sm text-negro/55 hover:text-morado">
                  <i className="ph-light ph-scissors" /> Anotar uso
                </button>
              )}
              {tienePermiso(sesion, 'compras:compra:consultar') && (
                <button type="button" onClick={() => abrir('compras')} className="flex items-center gap-1 text-sm text-negro/55 hover:text-morado">
                  <i className="ph-light ph-clock-counter-clockwise" /> Compras
                </button>
              )}
              {gestiona && <AccionesProducto producto={producto} />}
            </div>
          )}
        </div>
      </div>
      {creado && <Alerta tipo="exito">Producto creado</Alerta>}
      {anotando && <VentanaMaterial material={producto.codigo} onListo={() => setAnotando(false)} onCerrar={() => setAnotando(false)} />}
      <TableroProducto producto={producto} secciones={secciones} activa={activa} onElegir={abrir} />
      <ResumenProducto producto={producto} impuestos={impuestos} avance={avance} onCompletar={abrir} />
      {seccion && (
        <Ventana
          titulo={
            <span className="flex items-center gap-2">
              <i className={'ph-light text-xl text-morado ' + seccion.icono} /> {seccion.texto}
            </span>
          }
          ancho={ANCHAS.includes(activa) ? 'max-w-5xl' : 'max-w-3xl'}
          onCerrar={cerrar}
        >
          {PARTES_FORMULARIO.includes(activa) && <FormularioProductoCampos key={activa} producto={producto} impuestos={impuestos} seccion={activa} onGuardado={cerrar} />}
          {activa === 'cobro' && <CobroProducto producto={producto} impuestos={impuestos} editable={gestiona} onGuardado={cerrar} />}
          {activa === 'receta' && <EditorReceta producto={producto} editable={tienePermiso(sesion, 'productos:receta:gestionar')} />}
          {activa === 'bodega' && <UnidadesBodega producto={producto} impuestos={impuestos} onListo={cerrar} />}
          {activa === 'proveedores' && <ProveedoresProducto producto={producto} editable={gestiona} />}
          {activa === 'compras' && <ComprasProducto producto={producto} />}
        </Ventana>
      )}
    </div>
  )
}
