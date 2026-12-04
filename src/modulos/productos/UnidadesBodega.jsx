import { useState } from 'react'
import { Link } from 'react-router'
import Ayuda from '../../components/ui/Ayuda'
import { tienePermiso, useSesion } from '../auth/useSesion'
import AjustarExistencia from '../inventario/AjustarExistencia'
import MovimientosProducto from '../inventario/MovimientosProducto'
import SinExistencias from './SinExistencias'

// Cuanto hay y como se controla: comprar, o ajustar (agregar, retirar o dejar en lo contado)
export default function UnidadesBodega({ producto, impuestos, onListo }) {
  const { data: sesion } = useSesion()
  const boton = 'border border-tinta/10 bg-lienzo px-4 py-2 text-sm hover:bg-tinta/5'
  const [ajustando, setAjustando] = useState(false)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {tienePermiso(sesion, 'compras:compra:gestionar') && (
          <Link to={'/compras/nueva?producto=' + producto.codigo} className={boton}>
            <i className="ph-light ph-shopping-cart-simple" /> Las compré
          </Link>
        )}
        {tienePermiso(sesion, 'inventario:ajuste:gestionar') && (
          <button type="button" onClick={() => setAjustando(true)} className={boton}>
            <i className="ph-light ph-sliders-horizontal" /> Ajustar existencia
          </button>
        )}
        <Ayuda tema="ajustarExistencia" />
      </div>
      <MovimientosProducto item={producto.codigo} unidad={producto.unidadSimbolo} />
      {ajustando && <AjustarExistencia item={producto.codigo} onCerrar={() => setAjustando(false)} />}
      {producto.tipo === 'SIMPLE' && tienePermiso(sesion, 'productos:item:gestionar') && <SinExistencias producto={producto} impuestos={impuestos} onListo={onListo} />}
    </div>
  )
}
