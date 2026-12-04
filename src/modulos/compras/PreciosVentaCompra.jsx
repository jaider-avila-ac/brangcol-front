import CampoDinero from '../../components/ui/CampoDinero'
import { pesos } from '../../config/formato'
import { costoBase, margen } from './calculos'

const CLASE = 'w-28 border border-azul/10 bg-blanco px-2 py-1.5 text-sm outline-none focus:border-morado'

function textoMargen(valor) {
  return valor === null ? '—' : Math.round(valor) + ' %'
}

// Con el nuevo costo se ve cuanto se gana y se puede subir el precio de venta (las ventas anteriores no cambian)
export default function PreciosVentaCompra({ lineas, editable, onCambiar }) {
  function cambiar(indice, valor) {
    const copia = [...lineas]
    copia[indice] = { ...copia[indice], precioNuevo: valor }
    onCambiar(copia)
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-negro/55">
          <tr>
            <th className="py-2 pr-3 font-medium">Producto</th>
            <th className="py-2 pr-3 text-right font-medium">Costo nuevo</th>
            <th className="py-2 pr-3 text-right font-medium">Precio de venta</th>
            <th className="py-2 pr-3 text-right font-medium">Gana</th>
            {editable && <th className="py-2 pr-3 font-medium">Nuevo precio</th>}
            {editable && <th className="py-2 text-right font-medium">Ganaría</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-azul/10">
          {lineas.map((l, indice) => {
            const costo = costoBase(l)
            return (
              <tr key={l.clave}>
                <td className="py-2 pr-3">{l.nombre}</td>
                <td className="py-2 pr-3 text-right">
                  {pesos(costo)} <span className="text-xs text-negro/55">/ {l.unidad}</span>
                </td>
                <td className="py-2 pr-3 text-right">{pesos(l.precioVenta)}</td>
                <td className="py-2 pr-3 text-right">{textoMargen(margen(l.precioVenta, costo))}</td>
                {editable && (
                  <td className="py-2 pr-3">
                    <CampoDinero value={l.precioNuevo} onChange={(e) => cambiar(indice, e.target.value)} placeholder="Igual" className={CLASE} />
                  </td>
                )}
                {editable && <td className="py-2 text-right">{l.precioNuevo === '' ? '—' : textoMargen(margen(l.precioNuevo, costo))}</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
