import { cantidad, pesos } from '../../config/formato'
import { rutaArchivo } from './archivo'

// Tirilla para impresora de 80 mm: siempre con los datos de la empresa en texto
export default function Tirilla({ documento: d, plantilla }) {
  return (
    <div className="doc doc-tirilla">
      <div className="centro">
        {plantilla.logo && <img src={rutaArchivo(plantilla.logo)} alt="" className="doc-logo" />}
        <p className="fuerte">{plantilla.nombreComercial || plantilla.razonSocial}</p>
        {plantilla.documento && <p>{plantilla.documento}</p>}
        {plantilla.direccion && <p>{plantilla.direccion}</p>}
        {plantilla.telefono && <p>Tel. {plantilla.telefono}</p>}
      </div>
      <div className="separador" />
      <div>
        <p className="fuerte">
          {d.titulo} {d.numero}
        </p>
        {d.anulada && <p className="fuerte">*** ANULADA ***</p>}
        {d.aviso && <p className="fuerte">{d.aviso}</p>}
        {d.datos.map((dato) => (
          <p key={dato.etiqueta}>
            {dato.etiqueta}: {dato.valor}
          </p>
        ))}
        <p>Cliente: {d.cliente.nombre}</p>
        {d.cliente.documento && !d.cliente.consumidorFinal && <p>{d.cliente.documento}</p>}
      </div>
      <div className="separador" />
      <table>
        <tbody>
          {d.lineas.map((l) => (
            <tr key={l.orden}>
              <td>
                <span className="whitespace-pre-line">{l.descripcion}</span>
                <br />
                {cantidad(l.cantidad)} {l.unidad.toLowerCase()} x {pesos(l.precio)}
                {Number(l.descuentoPorcentaje) > 0 && ' -' + Number(l.descuentoPorcentaje) + '%'}
              </td>
              <td className="der">{pesos(l.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="separador" />
      {d.mostrarTotal && (
        <table>
          <tbody>
            <tr>
              <td>Subtotal</td>
              <td className="der">{pesos(d.totales.subtotal)}</td>
            </tr>
            {Number(d.totales.descuento) > 0 && (
              <tr>
                <td>Descuento</td>
                <td className="der">-{pesos(d.totales.descuento)}</td>
              </tr>
            )}
            <tr>
              <td>IVA</td>
              <td className="der">{pesos(d.totales.impuesto)}</td>
            </tr>
            <tr className="fuerte">
              <td>TOTAL</td>
              <td className="der">{pesos(d.totales.total)}</td>
            </tr>
            {d.pagos.map((p, indice) => (
              <tr key={indice}>
                <td>{p.texto}</td>
                <td className="der">{pesos(p.valor)}</td>
              </tr>
            ))}
            {d.saldo !== null && (
              <tr>
                <td>Debe</td>
                <td className="der">{pesos(d.saldo)}</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
      {d.observaciones && <p>{d.observaciones}</p>}
      {plantilla.mensaje && (
        <>
          <div className="separador" />
          <p className="centro" style={{ whiteSpace: 'pre-line' }}>
            {plantilla.mensaje}
          </p>
        </>
      )}
      <p className="centro">Gracias por su compra</p>
    </div>
  )
}
