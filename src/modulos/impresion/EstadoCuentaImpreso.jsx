import { fecha, pesos } from '../../config/formato'
import EmpresaDocumento from './EmpresaDocumento'

const DISENOS = { CLASICO: 'clasico', FRANJA: 'franja', LINEA: 'linea' }
const ESTADO = { PENDIENTE: 'Por pagar', PARCIAL: 'Con abono', PAGADA: 'Pagada', VENCIDA: 'Vencida' }

function hoy() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().substring(0, 10)
}

// Estado de cuenta para enviar al cliente: lo que debe factura por factura y su saldo a favor
export default function EstadoCuentaImpreso({ estado: e, plantilla, media }) {
  const pendientes = e.facturas.filter((f) => Number(f.saldo) > 0)
  const r = e.resumen
  return (
    <div className={'doc doc-hoja ' + (DISENOS[plantilla.diseno] || 'clasico') + (media ? ' media' : '')}>
      <div className="doc-encabezado">
        <EmpresaDocumento plantilla={plantilla} />
        <div className="doc-titulo">
          <p className="nombre">Estado de cuenta</p>
          <p className="doc-suave">Al {fecha(hoy())}</p>
        </div>
      </div>
      <div className="doc-bloques">
        <div className="doc-caja">
          <p className="etiqueta">Cliente</p>
          <p style={{ fontWeight: 600 }}>{e.cliente.nombre}</p>
          {e.cliente.documento && <p>{e.cliente.documento}</p>}
          {e.cliente.direccion && <p className="doc-suave">{e.cliente.direccion}</p>}
        </div>
        <div className="doc-caja doc-datos">
          <span className="doc-suave">Debe</span>
          <span style={{ fontWeight: 600 }}>{pesos(r.debe)}</span>
          <span className="doc-suave">Vencido</span>
          <span>{pesos(r.vencido)}</span>
          <span className="doc-suave">Saldo a favor</span>
          <span>{pesos(r.saldoFavor)}</span>
        </div>
      </div>
      <table className="doc-lineas">
        <thead>
          <tr>
            <th>Factura</th>
            <th>Fecha</th>
            <th>Vence</th>
            <th className="der">Total</th>
            <th className="der">Pagado</th>
            <th className="der">Debe</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {pendientes.length === 0 && (
            <tr>
              <td colSpan={7}>No tiene facturas por pagar.</td>
            </tr>
          )}
          {pendientes.map((f) => (
            <tr key={f.codigo}>
              <td>{f.numero}</td>
              <td>{fecha(f.fecha)}</td>
              <td>{f.vencimiento ? fecha(f.vencimiento) : ''}</td>
              <td className="der">{pesos(f.total)}</td>
              <td className="der">{pesos(f.pagado)}</td>
              <td className="der">{pesos(f.saldo)}</td>
              <td>{f.estado === 'VENCIDA' ? 'Vencida ' + f.diasVencida + ' d' : ESTADO[f.estado]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <table className="doc-totales">
        <tbody>
          <tr>
            <td className="doc-suave">Total que debe</td>
            <td style={{ textAlign: 'right' }}>{pesos(r.debe)}</td>
          </tr>
          {Number(r.saldoFavor) > 0 && (
            <tr>
              <td className="doc-suave">Saldo a favor</td>
              <td style={{ textAlign: 'right' }}>−{pesos(r.saldoFavor)}</td>
            </tr>
          )}
          <tr className="total">
            <td>Saldo a pagar</td>
            <td style={{ textAlign: 'right' }}>{pesos(Math.max(Number(r.debe) - Number(r.saldoFavor), 0))}</td>
          </tr>
        </tbody>
      </table>
      <div className="doc-pie">{plantilla.mensaje && <p className="doc-mensaje">{plantilla.mensaje}</p>}</div>
    </div>
  )
}
