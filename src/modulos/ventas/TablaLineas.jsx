import { cantidad, pesos } from '../../config/formato'

// Lineas de una venta o cotizacion ya registrada; el material gastado se ve aqui pero no sale impreso
export default function TablaLineas({ lineas, conFacturada }) {
  return (
    <section className="overflow-x-auto border border-borde bg-superficie">
      <table className="w-full text-sm">
        <thead className="bg-superficie-alt text-left text-suave">
          <tr>
            <th className="px-3 py-2 font-medium">Producto o servicio</th>
            <th className="px-3 py-2 text-right font-medium">Cantidad</th>
            <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">Precio</th>
            <th className="hidden px-3 py-2 text-right font-medium md:table-cell">Desc.</th>
            <th className="hidden px-3 py-2 text-right font-medium md:table-cell">IVA</th>
            {conFacturada && <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">Facturado</th>}
            <th className="px-3 py-2 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-borde">
          {lineas.map((l) => (
            <tr key={l.orden}>
              <td className="px-3 py-2">
                {l.descripcion}
                {l.medida && l.medida.materiales.length > 0 && (
                  <p className="text-xs text-suave">
                    Gasta {l.medida.materiales.map((m) => cantidad(m.cantidad) + ' ' + m.unidad.toLowerCase() + ' de ' + m.nombre).join(', ')}
                  </p>
                )}
              </td>
              <td className="px-3 py-2 text-right whitespace-nowrap">
                {cantidad(l.cantidad)} <span className="text-xs text-suave">{l.medida && l.medida.alto ? 'pieza' : l.unidad.toLowerCase()}</span>
              </td>
              <td className="hidden px-3 py-2 text-right sm:table-cell">{pesos(l.precio)}</td>
              <td className="hidden px-3 py-2 text-right md:table-cell">{Number(l.descuentoPorcentaje) > 0 ? Number(l.descuentoPorcentaje) + ' %' : '—'}</td>
              <td className="hidden px-3 py-2 text-right md:table-cell">{Number(l.impuestoPorcentaje) > 0 ? Number(l.impuestoPorcentaje) + ' %' : '—'}</td>
              {conFacturada && <td className="hidden px-3 py-2 text-right sm:table-cell">{cantidad(l.facturada)}</td>}
              <td className="px-3 py-2 text-right">{pesos(l.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
