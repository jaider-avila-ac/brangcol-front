import { esNumero, valorCelda } from './valor'

// Tabla de un informe con su fila de totales
export default function TablaReporte({ tabla }) {
  return (
    <div className="overflow-x-auto border border-borde bg-superficie">
      <table className="w-full text-sm">
        <thead className="bg-superficie-alt text-left text-suave">
          <tr>
            {tabla.columnas.map((c) => (
              <th key={c.clave} className={'px-3 py-2 font-medium whitespace-nowrap ' + (esNumero(c.tipo) ? 'text-right' : '')}>
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-borde">
          {tabla.filas.length === 0 && (
            <tr>
              <td colSpan={tabla.columnas.length} className="px-3 py-6 text-center text-suave">
                No hay datos en este periodo
              </td>
            </tr>
          )}
          {tabla.filas.map((fila, indice) => (
            <tr key={indice}>
              {tabla.columnas.map((c) => (
                <td key={c.clave} className={'px-3 py-2 ' + (esNumero(c.tipo) ? 'text-right whitespace-nowrap' : '')}>
                  {valorCelda(fila[c.clave], c.tipo)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {tabla.totales && tabla.filas.length > 0 && (
          <tfoot className="bg-superficie-alt font-semibold">
            <tr>
              {tabla.columnas.map((c, indice) => (
                <td key={c.clave} className={'px-3 py-2 ' + (esNumero(c.tipo) ? 'text-right whitespace-nowrap' : '')}>
                  {indice === 0 ? String(tabla.totales[c.clave] ?? '') : c.tipo === 'CANTIDAD' ? '' : valorCelda(tabla.totales[c.clave], c.tipo)}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
