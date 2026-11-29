import { Link } from 'react-router'
import { tienePermiso, useSesion } from '../auth/useSesion'
import MovimientosProducto from '../inventario/MovimientosProducto'

// Cuanto hay y como entran unidades: por compra o por ajuste si ya las tenia
export default function UnidadesBodega({ producto }) {
  const { data: sesion } = useSesion()
  const boton = 'border border-borde bg-superficie px-4 py-2 text-sm hover:bg-superficie-alt'

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {tienePermiso(sesion, 'compras:compra:gestionar') && (
          <Link to={'/compras/nueva?producto=' + producto.codigo} className={boton}>
            <i className="bi bi-cart3" /> Las compré
          </Link>
        )}
        {tienePermiso(sesion, 'inventario:ajuste:gestionar') && (
          <Link to="/inventario/ajustes/nuevo" className={boton}>
            <i className="bi bi-box-arrow-in-down" /> Ya las tenía
          </Link>
        )}
      </div>
      <MovimientosProducto item={producto.codigo} unidad={producto.unidadSimbolo} />
    </div>
  )
}
