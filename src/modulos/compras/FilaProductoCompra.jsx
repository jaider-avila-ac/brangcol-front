import CampoDinero from '../../components/ui/CampoDinero'
import { pesos } from '../../config/formato'
import { subtotalProducto } from './calculos'

const CLASE = 'border border-borde bg-superficie px-2 py-1.5 text-sm outline-none focus:border-marca'

// Un producto de la compra: cantidad en la presentacion elegida y costo por esa presentacion, sin IVA
export default function FilaProductoCompra({ linea, onCambiar, onQuitar }) {
  const compra = linea.presentaciones.filter((p) => p.paraCompra !== false)

  function cambiarPresentacion(codigo) {
    const elegida = compra.find((p) => p.unidad === codigo)
    const factor = elegida ? Number(elegida.factor) : 1
    const costo = linea.costoSugeridoBase > 0 ? String(Math.round(linea.costoSugeridoBase * factor * 100) / 100) : linea.costo
    const variable = Boolean(elegida && elegida.contenidoVariable)
    onCambiar({ ...linea, presentacion: codigo, factor, costo, variable, contenido: variable ? String(factor) : '' })
  }

  return (
    <tr>
      <td className="py-2 pr-3">
        <p>{linea.nombre}</p>
        <p className="text-xs text-suave">{linea.ayudaCosto}</p>
        {linea.maximo !== undefined && <p className="text-xs text-suave">Faltan por comprar {linea.maximo}</p>}
      </td>
      <td className="py-2 pr-3">
        <div className="flex items-center gap-1">
          <input type="number" min="0" step="any" value={linea.cantidad} onChange={(e) => onCambiar({ ...linea, cantidad: e.target.value })} className={CLASE + ' w-24'} />
          {compra.length > 0 ? (
            <select value={linea.presentacion} onChange={(e) => cambiarPresentacion(e.target.value)} className="border border-borde bg-superficie px-1 py-1.5 text-xs">
              <option value="">{linea.unidad}</option>
              {compra.map((p) => (
                <option key={p.unidad} value={p.unidad}>
                  {p.unidadNombre.toLowerCase()} ({Number(p.factor)} {linea.unidad})
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs text-suave">{linea.unidadOrden || linea.unidad}</span>
          )}
        </div>
        {linea.variable && (
          <div className="mt-1 flex items-center gap-1 text-xs text-suave">
            Trae
            <input type="number" min="0" step="any" value={linea.contenido} onChange={(e) => onCambiar({ ...linea, contenido: e.target.value })} className={CLASE + ' w-20'} />
            {linea.unidad}
            {Number(linea.cantidad) > 0 && Number(linea.contenido) > 0 && (
              <span>
                = {Math.round(Number(linea.cantidad) * Number(linea.contenido) * 100) / 100} {linea.unidad}
              </span>
            )}
          </div>
        )}
      </td>
      <td className="py-2 pr-3">
        <CampoDinero value={linea.costo} onChange={(e) => onCambiar({ ...linea, costo: e.target.value })} className={CLASE + ' w-32'} />
      </td>
      <td className="py-2 pr-3 text-suave">{Number(linea.tarifa) > 0 ? Number(linea.tarifa) + ' %' : 'Sin IVA'}</td>
      <td className="py-2 pr-3 text-right">{pesos(subtotalProducto(linea))}</td>
      <td className="py-2 text-right">
        <button type="button" onClick={onQuitar} className="text-suave hover:text-marca" aria-label="Quitar">
          <i className="bi bi-trash" />
        </button>
      </td>
    </tr>
  )
}
