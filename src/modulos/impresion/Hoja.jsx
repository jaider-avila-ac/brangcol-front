import { cantidad, pesos } from '../../config/formato'
import { rutaArchivo } from './archivo'
import EmpresaDocumento from './EmpresaDocumento'

const DISENOS = { CLASICO: 'clasico', FRANJA: 'franja', LINEA: 'linea' }

// Documento en carta o media carta con el diseno elegido por la empresa
export default function Hoja({ documento: d, plantilla, media }) {
  const conDescuento = d.lineas.some((l) => Number(l.descuentoPorcentaje) > 0)
  const conIva = d.lineas.some((l) => Number(l.impuestoPorcentaje) > 0)
  const franja = plantilla.diseno === 'FRANJA'

  return (
    <div className={'doc doc-hoja ' + (DISENOS[plantilla.diseno] || 'clasico') + (media ? ' media' : '')}>
      {franja ? (
        <>
          <EmpresaDocumento plantilla={plantilla} />
          <div className="doc-franja">
            <span className="nombre">{d.titulo}</span>
            <span className="numero">{d.numero}</span>
          </div>
        </>
      ) : (
        <div className="doc-encabezado">
          <EmpresaDocumento plantilla={plantilla} />
          <div className="doc-titulo">
            <p className="nombre">{d.titulo}</p>
            <p className="numero">{d.numero}</p>
          </div>
        </div>
      )}

      {d.anulada && <div className="doc-anulada">ANULADA</div>}
      {d.aviso && <p className="doc-aviso">{d.aviso}</p>}

      <div className="doc-bloques">
        <div className="doc-caja">
          <p className="etiqueta">{d.etiquetaTercero || 'Cliente'}</p>
          <p style={{ fontWeight: 600 }}>{d.cliente.nombre}</p>
          {d.cliente.documento && !d.cliente.consumidorFinal && <p>{d.cliente.documento}</p>}
          {d.cliente.direccion && <p className="doc-suave">{d.cliente.direccion}</p>}
          {(d.cliente.telefono || d.cliente.correo) && <p className="doc-suave">{[d.cliente.telefono, d.cliente.correo].filter(Boolean).join(' · ')}</p>}
        </div>
        <div className="doc-caja doc-datos">
          {d.datos.map((dato) => (
            <Fila key={dato.etiqueta} etiqueta={dato.etiqueta} valor={dato.valor} />
          ))}
        </div>
      </div>

      <table className="doc-lineas">
        <thead>
          <tr>
            <th>Descripción</th>
            <th className="der">Cantidad</th>
            <th className="der">Precio</th>
            {conDescuento && <th className="der">Desc.</th>}
            {conIva && <th className="der">IVA</th>}
            <th className="der">Total</th>
          </tr>
        </thead>
        <tbody>
          {d.lineas.map((l) => (
            <tr key={l.orden}>
              <td className="whitespace-pre-line">{l.descripcion}</td>
              <td className="der">
                {cantidad(l.cantidad)} {l.unidad.toLowerCase()}
              </td>
              <td className="der">{pesos(l.precio)}</td>
              {conDescuento && <td className="der">{Number(l.descuentoPorcentaje) > 0 ? Number(l.descuentoPorcentaje) + ' %' : ''}</td>}
              {conIva && <td className="der">{Number(l.impuestoPorcentaje) > 0 ? Number(l.impuestoPorcentaje) + ' %' : ''}</td>}
              <td className="der">{pesos(l.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {d.mostrarTotal && (
        <table className="doc-totales">
          <tbody>
            <tr>
              <td className="doc-suave">Subtotal</td>
              <td style={{ textAlign: 'right' }}>{pesos(d.totales.subtotal)}</td>
            </tr>
            {Number(d.totales.descuento) > 0 && (
              <tr>
                <td className="doc-suave">Descuento</td>
                <td style={{ textAlign: 'right' }}>−{pesos(d.totales.descuento)}</td>
              </tr>
            )}
            <tr>
              <td className="doc-suave">IVA</td>
              <td style={{ textAlign: 'right' }}>{pesos(d.totales.impuesto)}</td>
            </tr>
            <tr className="total">
              <td>Total</td>
              <td style={{ textAlign: 'right' }}>{pesos(d.totales.total)}</td>
            </tr>
            {d.pagos.map((p, indice) => (
              <tr key={indice}>
                <td className="doc-suave">{p.texto}</td>
                <td style={{ textAlign: 'right' }}>{pesos(p.valor)}</td>
              </tr>
            ))}
            {d.saldo !== null && (
              <tr>
                <td style={{ fontWeight: 600 }}>Queda debiendo</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>{pesos(d.saldo)}</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {(d.condiciones || d.observaciones) && (
        <div>
          {d.condiciones && <p style={{ whiteSpace: 'pre-line', margin: 0 }}>{d.condiciones}</p>}
          {d.observaciones && <p className="doc-suave" style={{ whiteSpace: 'pre-line', margin: 0 }}>{d.observaciones}</p>}
        </div>
      )}

      <div className="doc-pie">
        {plantilla.mensaje && <p className="doc-mensaje">{plantilla.mensaje}</p>}
        {plantilla.membretePie && <img src={rutaArchivo(plantilla.membretePie)} alt="" className="doc-pie-imagen" />}
      </div>
    </div>
  )
}

function Fila({ etiqueta, valor }) {
  return (
    <>
      <span className="doc-suave">{etiqueta}</span>
      <span>{valor}</span>
    </>
  )
}
