import { pesos } from '../../config/formato'

// Las cuentas contables que mueve la compra y sus pagos (debe igual a haber)
export default function CuentasCompra({ cuentas }) {
  if (cuentas.length === 0) {
    return null
  }
  let debito = 0
  let credito = 0
  for (const c of cuentas) {
    debito += Number(c.debito)
    credito += Number(c.credito)
  }
  return (
    <section className="flex flex-col gap-2 caja">
      <p className="font-semibold">Cuentas contables</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Cuenta</th>
              <th>Para qué</th>
              <th className="text-right">Debe</th>
              <th className="text-right">Haber</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tinta/10">
            {cuentas.map((c, indice) => (
              <tr key={indice}>
                <td>
                  {c.cuenta} <span className="text-tinta/55">{c.nombre}</span>
                </td>
                <td className="text-tinta/55">{c.detalle}</td>
                <td className="text-right">{Number(c.debito) > 0 ? pesos(c.debito) : ''}</td>
                <td className="text-right">{Number(c.credito) > 0 ? pesos(c.credito) : ''}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-tinta/10 font-semibold">
              <td colSpan={2}>
                Sumas
              </td>
              <td className="text-right">{pesos(debito)}</td>
              <td className="text-right">{pesos(credito)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
