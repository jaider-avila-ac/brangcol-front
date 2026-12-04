import { pesos } from '../../config/formato'

export default function TotalesCompra({ subtotal, impuesto, total }) {
  return (
    <dl className="ml-auto grid w-full max-w-xs grid-cols-2 gap-y-1 text-sm">
      <dt className="text-negro/55">Subtotal</dt>
      <dd className="text-right">{pesos(subtotal)}</dd>
      <dt className="text-negro/55">IVA</dt>
      <dd className="text-right">{pesos(impuesto)}</dd>
      <dt className="font-semibold">Total</dt>
      <dd className="text-right font-semibold">{pesos(total)}</dd>
    </dl>
  )
}
