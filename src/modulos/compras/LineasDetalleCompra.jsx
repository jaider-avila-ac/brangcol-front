import { cantidad, pesos } from '../../config/formato'

// Lo que se compro, con lo que ya se devolvio, y los totales
export default function LineasDetalleCompra({ compra }) {
  return (
    <section className="flex flex-col gap-3 caja">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Producto o gasto</th>
              <th className="text-right">Cantidad</th>
              <th className="text-right">Costo</th>
              <th className="text-right">IVA</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tinta/10">
            {compra.lineas.map((l) => (
              <tr key={l.orden}>
                <td>
                  <p>{l.descripcion}</p>
                  {l.item && compra.estadoRecepcion !== 'RECIBIDA' && (
                    <p className={'text-xs ' + (Number(l.recibida) < Number(l.cantidad) ? 'font-semibold text-acento' : 'text-tinta/55')}>
                      Recibido {cantidad(l.recibida)} de {cantidad(l.cantidad)}
                    </p>
                  )}
                  {Number(l.devuelta) > 0 && <p className="text-xs text-tinta/55">Devueltas: {cantidad(l.devuelta)}</p>}
                </td>
                <td className="text-right">
                  {cantidad(l.cantidad)} <span className="text-xs text-tinta/55">{l.unidad.toLowerCase()}</span>
                  {l.contenido && <span className="block text-xs text-tinta/55">{cantidad(l.contenido)} {l.unidadBase} c/u</span>}
                </td>
                <td className="text-right">{pesos(l.costo)}</td>
                <td className="text-right">{pesos(l.impuesto)}</td>
                <td className="text-right">{pesos(l.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="ml-auto grid w-full max-w-xs grid-cols-2 gap-y-1 text-sm">
        <dt className="text-tinta/55">Subtotal</dt>
        <dd className="text-right">{pesos(compra.subtotal)}</dd>
        <dt className="text-tinta/55">IVA</dt>
        <dd className="text-right">{pesos(compra.impuesto)}</dd>
        {Number(compra.retencion) > 0 && (
          <>
            <dt className="text-tinta/55">Retenciones</dt>
            <dd className="text-right">-{pesos(compra.retencion)}</dd>
          </>
        )}
        <dt className="font-semibold">Total</dt>
        <dd className="text-right font-semibold">{pesos(compra.total)}</dd>
        <dt className="text-tinta/55">Pagado</dt>
        <dd className="text-right">{pesos(compra.pagado)}</dd>
        <dt className="font-semibold">Debe</dt>
        <dd className="text-right font-semibold">{pesos(compra.saldo)}</dd>
      </dl>
    </section>
  )
}
