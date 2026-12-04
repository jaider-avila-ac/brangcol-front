import { cantidad, pesos } from '../../config/formato'

// Lineas de una venta o cotizacion ya registrada; el material gastado se ve aqui pero no sale impreso.
// extra: lo que se muestra debajo de cada linea (el estado de su material en una venta)
export default function TablaLineas({ lineas, conFacturada, extra }) {
  return (
    <section className="overflow-x-auto border border-tinta/10 bg-lienzo">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th>Producto o servicio</th>
            <th className="text-right">Cantidad</th>
            <th className="hidden text-right sm:table-cell">Precio</th>
            <th className="hidden text-right md:table-cell">Desc.</th>
            <th className="hidden text-right md:table-cell">IVA</th>
            {conFacturada && <th className="hidden text-right sm:table-cell">Facturado</th>}
            <th className="text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-tinta/10">
          {lineas.map((l) => (
            <tr key={l.orden}>
              <td>
                <span className="whitespace-pre-line">{l.descripcion}</span>
                {!extra && l.medida && l.medida.materiales.length > 0 && (
                  <p className="text-xs text-tinta/55">Gasta {l.medida.materiales.map((m) => cantidad(m.cantidad) + ' ' + m.unidad.toLowerCase() + ' de ' + m.nombre).join(', ')}</p>
                )}
                {extra && extra(l)}
              </td>
              <td className="text-right whitespace-nowrap">
                {cantidad(l.cantidad)} <span className="text-xs text-tinta/55">{l.medida && l.medida.alto ? 'pieza' : l.unidad.toLowerCase()}</span>
              </td>
              <td className="hidden text-right sm:table-cell">{pesos(l.precio)}</td>
              <td className="hidden text-right md:table-cell">{Number(l.descuentoPorcentaje) > 0 ? Number(l.descuentoPorcentaje) + ' %' : '—'}</td>
              <td className="hidden text-right md:table-cell">{Number(l.impuestoPorcentaje) > 0 ? Number(l.impuestoPorcentaje) + ' %' : '—'}</td>
              {conFacturada && <td className="hidden text-right sm:table-cell">{cantidad(l.facturada)}</td>}
              <td className="text-right">{pesos(l.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
