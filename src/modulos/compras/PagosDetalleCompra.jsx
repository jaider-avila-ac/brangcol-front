import { fecha, pesos } from '../../config/formato'

// Pagos, cruces de saldo a favor y devoluciones de la compra
export default function PagosDetalleCompra({ pagos, devoluciones }) {
  if (pagos.length === 0 && devoluciones.length === 0) {
    return null
  }
  return (
    <section className="flex flex-col gap-2 border border-azul/10 bg-blanco p-4">
      <p className="font-semibold">Pagos y devoluciones</p>
      <ul className="divide-y divide-azul/10 text-sm">
        {pagos.map((p, indice) => (
          <li key={'p' + indice} className="flex justify-between gap-3 py-2">
            <span>
              {p.origen === 'EGRESO' ? 'Pago ' + p.numero + ' desde ' + p.cuenta + ' (' + p.medio + ')' : 'Descontado del saldo a favor'}
              <span className="ml-2 text-xs text-negro/55">{fecha(p.fecha)}</span>
            </span>
            <span>{pesos(p.valor)}</span>
          </li>
        ))}
        {devoluciones.map((d) => (
          <li key={d.codigo} className="flex justify-between gap-3 py-2">
            <span>
              Devolución: {d.motivo}
              <span className="ml-2 text-xs text-negro/55">{fecha(d.fecha)}</span>
            </span>
            <span>{pesos(d.total)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
