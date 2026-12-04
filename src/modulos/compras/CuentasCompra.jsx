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
    <section className="flex flex-col gap-2 border border-azul/10 bg-blanco p-4">
      <p className="font-semibold">Cuentas contables</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-negro/55">
            <tr>
              <th className="py-2 pr-3 font-medium">Cuenta</th>
              <th className="py-2 pr-3 font-medium">Para qué</th>
              <th className="py-2 pr-3 text-right font-medium">Debe</th>
              <th className="py-2 text-right font-medium">Haber</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-azul/10">
            {cuentas.map((c, indice) => (
              <tr key={indice}>
                <td className="py-2 pr-3">
                  {c.cuenta} <span className="text-negro/55">{c.nombre}</span>
                </td>
                <td className="py-2 pr-3 text-negro/55">{c.detalle}</td>
                <td className="py-2 pr-3 text-right">{Number(c.debito) > 0 ? pesos(c.debito) : ''}</td>
                <td className="py-2 text-right">{Number(c.credito) > 0 ? pesos(c.credito) : ''}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-azul/10 font-semibold">
              <td className="py-2 pr-3" colSpan={2}>
                Sumas
              </td>
              <td className="py-2 pr-3 text-right">{pesos(debito)}</td>
              <td className="py-2 text-right">{pesos(credito)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
