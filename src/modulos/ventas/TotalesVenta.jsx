import { pesos } from '../../config/formato'

export default function TotalesVenta({ suma, grande }) {
  return (
    <dl className="grid w-full grid-cols-2 gap-y-1 text-sm">
      <dt className="text-tinta/55">Subtotal</dt>
      <dd className="text-right">{pesos(suma.subtotal)}</dd>
      {suma.descuento > 0 && (
        <>
          <dt className="text-tinta/55">Descuento</dt>
          <dd className="text-right">−{pesos(suma.descuento)}</dd>
        </>
      )}
      <dt className="text-tinta/55">IVA</dt>
      <dd className="text-right">{pesos(suma.impuesto)}</dd>
      <dt className={'font-semibold ' + (grande ? 'text-lg' : '')}>Total</dt>
      <dd className={'text-right font-semibold ' + (grande ? 'text-2xl text-acento' : '')}>{pesos(suma.total)}</dd>
    </dl>
  )
}
