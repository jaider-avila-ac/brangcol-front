import { esNumero, valorCelda } from '../reportes/valor'
import EmpresaDocumento from './EmpresaDocumento'

const DISENOS = { CLASICO: 'clasico', FRANJA: 'franja', LINEA: 'linea' }

// Informe para imprimir o guardar en PDF con el membrete de la empresa
export default function ReporteImpreso({ tabla, plantilla, media }) {
  return (
    <div className={'doc doc-hoja ' + (DISENOS[plantilla.diseno] || 'clasico') + (media ? ' media' : '')}>
      <div className="doc-encabezado">
        <EmpresaDocumento plantilla={plantilla} />
        <div className="doc-titulo">
          <p className="nombre">{tabla.titulo}</p>
          <p className="doc-suave">{tabla.subtitulo}</p>
        </div>
      </div>
      <table className="doc-lineas">
        <thead>
          <tr>
            {tabla.columnas.map((c) => (
              <th key={c.clave} className={esNumero(c.tipo) ? 'der' : ''}>
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tabla.filas.length === 0 && (
            <tr>
              <td colSpan={tabla.columnas.length}>No hay datos en este periodo.</td>
            </tr>
          )}
          {tabla.filas.map((fila, indice) => (
            <tr key={indice}>
              {tabla.columnas.map((c) => (
                <td key={c.clave} className={esNumero(c.tipo) ? 'der' : ''}>
                  {valorCelda(fila[c.clave], c.tipo)}
                </td>
              ))}
            </tr>
          ))}
          {tabla.totales && tabla.filas.length > 0 && (
            <tr style={{ fontWeight: 600 }}>
              {tabla.columnas.map((c) => (
                <td key={c.clave} className={esNumero(c.tipo) ? 'der' : ''}>
                  {c.tipo === 'CANTIDAD' ? '' : valorCelda(tabla.totales[c.clave], c.tipo)}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
