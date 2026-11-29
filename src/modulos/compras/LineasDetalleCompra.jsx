import { cantidad, pesos } from '../../config/formato'

// Lo que se compro, con lo que ya se devolvio, y los totales
export default function LineasDetalleCompra({ compra }) {
  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-suave">
            <tr>
              <th className="py-2 pr-3 font-medium">Producto o gasto</th>
              <th className="py-2 pr-3 text-right font-medium">Cantidad</th>
              <th className="py-2 pr-3 text-right font-medium">Costo</th>
              <th className="py-2 pr-3 text-right font-medium">IVA</th>
              <th className="py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {compra.lineas.map((l) => (
              <tr key={l.orden}>
                <td className="py-2 pr-3">
                  <p>{l.descripcion}</p>
                  {l.item && compra.estadoRecepcion !== 'RECIBIDA' && (
                    <p className={'text-xs ' + (Number(l.recibida) < Number(l.cantidad) ? 'font-semibold text-marca' : 'text-suave')}>
                      Recibido {cantidad(l.recibida)} de {cantidad(l.cantidad)}
                    </p>
                  )}
                  {Number(l.devuelta) > 0 && <p className="text-xs text-suave">Devueltas: {cantidad(l.devuelta)}</p>}
                </td>
                <td className="py-2 pr-3 text-right">
                  {cantidad(l.cantidad)} <span className="text-xs text-suave">{l.unidad.toLowerCase()}</span>
                  {l.contenido && <span className="block text-xs text-suave">{cantidad(l.contenido)} {l.unidadBase} c/u</span>}
                </td>
                <td className="py-2 pr-3 text-right">{pesos(l.costo)}</td>
                <td className="py-2 pr-3 text-right">{pesos(l.impuesto)}</td>
                <td className="py-2 text-right">{pesos(l.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="ml-auto grid w-full max-w-xs grid-cols-2 gap-y-1 text-sm">
        <dt className="text-suave">Subtotal</dt>
        <dd className="text-right">{pesos(compra.subtotal)}</dd>
        <dt className="text-suave">IVA</dt>
        <dd className="text-right">{pesos(compra.impuesto)}</dd>
        {Number(compra.retencion) > 0 && (
          <>
            <dt className="text-suave">Retenciones</dt>
            <dd className="text-right">-{pesos(compra.retencion)}</dd>
          </>
        )}
        <dt className="font-semibold">Total</dt>
        <dd className="text-right font-semibold">{pesos(compra.total)}</dd>
        <dt className="text-suave">Pagado</dt>
        <dd className="text-right">{pesos(compra.pagado)}</dd>
        <dt className="font-semibold">Debe</dt>
        <dd className="text-right font-semibold">{pesos(compra.saldo)}</dd>
      </dl>
    </section>
  )
}
