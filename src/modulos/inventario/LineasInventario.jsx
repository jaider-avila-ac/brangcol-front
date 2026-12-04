import CampoDinero from '../../components/ui/CampoDinero'
import { cantidad } from '../../config/formato'
import BuscadorExistencia from './BuscadorExistencia'
import UnidadLinea from './UnidadLinea'

// Editor de los productos de un documento. conSentido: elegir entrada o salida; conCosto: costo de las entradas
export default function LineasInventario({ lineas, onCambiar, bodega, conSentido, conCosto, sentidoFijo }) {
  function agregar(existencia) {
    onCambiar([
      ...lineas,
      {
        item: existencia.item,
        nombre: existencia.nombre,
        unidad: existencia.unidad,
        permiteFraccion: existencia.permiteFraccion,
        disponible: existencia.cantidad,
        sentido: sentidoFijo || 'ENTRADA',
        presentacion: '',
        costoBase: Number(existencia.costoPromedio) || 0,
        cantidad: '',
        costo: Number(existencia.costoPromedio) > 0 ? String(Number(existencia.costoPromedio)) : '',
      },
    ])
  }

  function cambiar(indice, campo, valor) {
    const copia = [...lineas]
    copia[indice] = { ...copia[indice], [campo]: valor }
    onCambiar(copia)
  }

  // El costo sugerido pasa a ser el de la unidad elegida (una resma cuesta 500 hojas)
  function cambiarUnidad(indice, codigo, factor) {
    const copia = [...lineas]
    const l = copia[indice]
    copia[indice] = { ...l, presentacion: codigo, costo: l.costoBase > 0 ? String(Math.round(l.costoBase * factor * 100) / 100) : l.costo }
    onCambiar(copia)
  }

  function quitar(indice) {
    onCambiar(lineas.filter((_, i) => i !== indice))
  }

  const clase = 'w-full border border-azul/10 bg-blanco px-2 py-1.5 text-sm outline-none focus:border-morado'

  return (
    <div className="flex flex-col gap-3">
      <BuscadorExistencia bodega={bodega} excluir={lineas.map((l) => l.item)} onElegir={agregar} />
      {lineas.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-negro/55">
              <tr>
                <th className="py-2 pr-3 font-medium">Producto</th>
                {conSentido && <th className="py-2 pr-3 font-medium">Entra o sale</th>}
                <th className="py-2 pr-3 font-medium">Cantidad</th>
                {conCosto && <th className="py-2 pr-3 font-medium">Costo por la unidad elegida</th>}
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-azul/10">
              {lineas.map((l, indice) => (
                <tr key={l.item}>
                  <td className="py-2 pr-3">
                    <p>{l.nombre}</p>
                    <p className="text-xs text-negro/55">
                      Tiene {cantidad(l.disponible)} {l.unidad}
                    </p>
                  </td>
                  {conSentido && (
                    <td className="py-2 pr-3">
                      <select value={l.sentido} onChange={(e) => cambiar(indice, 'sentido', e.target.value)} className={clase}>
                        <option value="ENTRADA">Entra</option>
                        <option value="SALIDA">Sale</option>
                      </select>
                    </td>
                  )}
                  <td className="py-2 pr-3">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        step={l.permiteFraccion ? 'any' : '1'}
                        value={l.cantidad}
                        onChange={(e) => cambiar(indice, 'cantidad', e.target.value)}
                        className={clase + ' w-28'}
                      />
                      <UnidadLinea item={l.item} unidadBase={l.unidad} valor={l.presentacion} onCambiar={(codigo, factor) => cambiarUnidad(indice, codigo, factor)} />
                    </div>
                  </td>
                  {conCosto && (
                    <td className="py-2 pr-3">
                      {l.sentido === 'ENTRADA' ? (
                        <CampoDinero value={l.costo} onChange={(e) => cambiar(indice, 'costo', e.target.value)} placeholder="Costo actual" className={clase + ' w-32'} />
                      ) : (
                        <span className="text-xs text-negro/55">Al costo actual</span>
                      )}
                    </td>
                  )}
                  <td className="py-2 text-right">
                    <button type="button" onClick={() => quitar(indice)} className="text-negro/55 hover:text-morado" aria-label="Quitar">
                      <i className="bi bi-trash" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
