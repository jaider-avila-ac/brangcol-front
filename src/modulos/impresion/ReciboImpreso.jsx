import { fecha, pesos } from '../../config/formato'
import EmpresaDocumento from './EmpresaDocumento'

const TITULO = { ABONO: 'Recibo de caja', ANTICIPO: 'Recibo de anticipo', CONTADO: 'Pago de contado' }
const DISENOS = { CLASICO: 'clasico', FRANJA: 'franja', LINEA: 'linea' }

// Pago a una factura: abono si quedo saldo, pago total si quedo en cero (saldo guardado al registrarlo)
function conceptoFactura(f) {
  if (f.saldoDespues === null || f.saldoDespues === undefined) {
    return 'Pago a la factura ' + f.numero
  }
  return Number(f.saldoDespues) > 0 ? 'Abono a la factura ' + f.numero + ' · queda debiendo ' + pesos(f.saldoDespues) : 'Pago total de la factura ' + f.numero
}

function conceptoCuenta(r) {
  if (r.saldoDespues === null || r.saldoDespues === undefined) {
    return 'Pago a la cuenta ' + r.cuentaNumero
  }
  return Number(r.saldoDespues) > 0 ? 'Abono a la cuenta ' + r.cuentaNumero + ' · queda debiendo ' + pesos(r.saldoDespues) : 'Pago total de la cuenta ' + r.cuentaNumero
}

// Recibo de caja o de anticipo: cuanto pago el cliente, como y a que facturas
export default function ReciboImpreso({ recibo: r, plantilla, formato }) {
  const titulo = r.cuenta ? 'Recibo de caja' : TITULO[r.tipo] || 'Recibo'
  if (formato === 'TIRILLA') {
    return (
      <div className="doc doc-tirilla">
        <div className="centro">
          <p className="fuerte">{plantilla.nombreComercial || plantilla.razonSocial}</p>
          {plantilla.documento && <p>{plantilla.documento}</p>}
        </div>
        <div className="separador" />
        <p className="fuerte">
          {titulo} {r.numero}
        </p>
        {r.estado === 'ANULADO' && <p className="fuerte">*** ANULADO ***</p>}
        <p>Fecha: {fecha(r.fecha)}</p>
        <p>Cliente: {r.cliente}</p>
        <div className="separador" />
        <table>
          <tbody>
            {r.facturas.map((f) => (
              <tr key={f.factura}>
                <td>{conceptoFactura(f)}</td>
                <td className="der">{pesos(f.valor)}</td>
              </tr>
            ))}
            {r.cuenta && (
              <tr>
                <td>{conceptoCuenta(r)}</td>
                <td className="der">{pesos(r.valor)}</td>
              </tr>
            )}
            {Number(r.aFavor) > 0 && !r.cuenta && (
              <tr>
                <td>Queda a favor</td>
                <td className="der">{pesos(r.aFavor)}</td>
              </tr>
            )}
            <tr className="fuerte">
              <td>TOTAL RECIBIDO</td>
              <td className="der">{pesos(r.valor)}</td>
            </tr>
            {r.medios.map((m, indice) => (
              <tr key={indice}>
                <td>{m.medio + (m.referencia ? ' ref. ' + m.referencia : '')}</td>
                <td className="der">{pesos(m.valor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {r.recibidoPor && <p>Recibió: {r.recibidoPor}</p>}
      </div>
    )
  }
  return (
    <div className={'doc doc-hoja ' + (DISENOS[plantilla.diseno] || 'clasico') + (formato === 'MEDIA_CARTA' ? ' media' : '')}>
      <div className="doc-encabezado">
        <EmpresaDocumento plantilla={plantilla} />
        <div className="doc-titulo">
          <p className="nombre">{titulo}</p>
          <p className="numero">{r.numero}</p>
        </div>
      </div>
      {r.estado === 'ANULADO' && <div className="doc-anulada">ANULADO</div>}
      <div className="doc-bloques">
        <div className="doc-caja">
          <p className="etiqueta">Recibimos de</p>
          <p style={{ fontWeight: 600 }}>{r.cliente}</p>
          {r.clienteDocumento && <p>{r.clienteDocumento}</p>}
        </div>
        <div className="doc-caja doc-datos">
          <span className="doc-suave">Fecha</span>
          <span>{fecha(r.fecha)}</span>
          <span className="doc-suave">La suma de</span>
          <span style={{ fontWeight: 600 }}>{pesos(r.valor)}</span>
          {r.recibidoPor && (
            <>
              <span className="doc-suave">Recibió</span>
              <span>{r.recibidoPor}</span>
            </>
          )}
        </div>
      </div>
      <table className="doc-lineas">
        <thead>
          <tr>
            <th>Concepto</th>
            <th className="der">Valor</th>
          </tr>
        </thead>
        <tbody>
          {r.facturas.map((f) => (
            <tr key={f.factura}>
              <td>{conceptoFactura(f)}</td>
              <td className="der">{pesos(f.valor)}</td>
            </tr>
          ))}
          {r.cuenta && (
            <tr>
              <td>{conceptoCuenta(r)}</td>
              <td className="der">{pesos(r.valor)}</td>
            </tr>
          )}
          {Number(r.aFavor) > 0 && !r.cuenta && (
            <tr>
              <td>{r.tipo === 'ANTICIPO' ? 'Anticipo (queda a favor del cliente)' : 'Queda a favor del cliente'}</td>
              <td className="der">{pesos(r.aFavor)}</td>
            </tr>
          )}
        </tbody>
      </table>
      <table className="doc-totales">
        <tbody>
          <tr className="total">
            <td>Total recibido</td>
            <td style={{ textAlign: 'right' }}>{pesos(r.valor)}</td>
          </tr>
          {r.medios.map((m, indice) => (
            <tr key={indice}>
              <td className="doc-suave">{m.medio + (m.referencia ? ' ref. ' + m.referencia : '')}</td>
              <td style={{ textAlign: 'right' }}>{pesos(m.valor)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {r.observacion && <p className="doc-suave" style={{ margin: 0 }}>{r.observacion}</p>}
      <div className="doc-pie">{plantilla.mensaje && <p className="doc-mensaje">{plantilla.mensaje}</p>}</div>
    </div>
  )
}
