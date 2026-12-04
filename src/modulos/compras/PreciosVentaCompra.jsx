import CampoDinero from '../../components/ui/CampoDinero'
import { pesos } from '../../config/formato'
import { costoBase, margen } from './calculos'
import { CAMPO_COMPACTO } from '../../components/ui/estilosCampo'

const CLASE = 'w-28 ' + CAMPO_COMPACTO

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
        <thead>
          <tr>
            <th>Producto</th>
            <th className="text-right">Costo nuevo</th>
            <th className="text-right">Precio de venta</th>
            <th className="text-right">Gana</th>
            {editable && <th>Nuevo precio</th>}
            {editable && <th className="text-right">Ganaría</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-tinta/10">
          {lineas.map((l, indice) => {
            const costo = costoBase(l)
            return (
              <tr key={l.clave}>
                <td>{l.nombre}</td>
                <td className="text-right">
                  {pesos(costo)} <span className="text-xs text-tinta/55">/ {l.unidad}</span>
                </td>
                <td className="text-right">{pesos(l.precioVenta)}</td>
                <td className="text-right">{textoMargen(margen(l.precioVenta, costo))}</td>
                {editable && (
                  <td>
                    <CampoDinero value={l.precioNuevo} onChange={(e) => cambiar(indice, e.target.value)} placeholder="Igual" className={CLASE} />
                  </td>
                )}
                {editable && <td className="text-right">{l.precioNuevo === '' ? '—' : textoMargen(margen(l.precioNuevo, costo))}</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
