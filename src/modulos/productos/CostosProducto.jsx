import { pesos } from '../../config/formato'

// Lo que cuesta frente a lo que se vende: el margen se calcula sobre el precio sin impuesto
export default function CostosProducto({ producto }) {
  const promedio = Number(producto.costoPromedio || 0)
  const ultimo = producto.ultimoCosto === null ? null : Number(producto.ultimoCosto)
  const precio = Number(producto.precioVenta || 0)
  const margen = precio > 0 && promedio > 0 ? ((precio - promedio) / precio) * 100 : null

  return (
    <section className="flex flex-col gap-4 border border-azul/10 bg-blanco p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Cifra etiqueta={'Costo promedio por ' + producto.unidadSimbolo} valor={promedio > 0 ? pesos(promedio) : 'Sin costo aún'} />
      <Cifra etiqueta="Último costo de compra" valor={ultimo === null || ultimo === 0 ? 'Sin compras aún' : pesos(ultimo)} />
      <Cifra
        etiqueta="Margen sobre el precio"
        valor={margen === null ? '—' : margen.toFixed(1).replace('.', ',') + ' %'}
        ayuda={margen !== null && margen < 0 ? 'Se está vendiendo por debajo del costo' : null}
      />
      </div>
      <Presentaciones producto={producto} promedio={promedio} precio={precio} />
    </section>
  )
}

// Costo y precio de cada presentacion: compra por rollo de 100 m y venta por metro, caja de 12 y unidad...
function Presentaciones({ producto, promedio, precio }) {
  const unidades = producto.unidades || []
  if (unidades.length === 0 || promedio <= 0) {
    return null
  }
  const filas = [{ clave: 'base', nombre: producto.unidadSimbolo, factor: 1, precio: precio, vende: true }]
  for (const u of unidades) {
    const factor = Number(u.factor)
    filas.push({
      clave: u.unidad,
      nombre: (u.unidadNombre || u.unidad).toLowerCase(),
      factor,
      precio: u.paraVenta === false ? null : u.precioVenta !== null && u.precioVenta !== undefined ? Number(u.precioVenta) : precio * factor,
      vende: u.paraVenta !== false,
    })
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-negro/55">
          <tr>
            <th className="pb-1 font-medium">Presentación</th>
            <th className="pb-1 text-right font-medium">Contiene</th>
            <th className="pb-1 text-right font-medium">Costo</th>
            <th className="pb-1 text-right font-medium">Precio de venta</th>
            <th className="pb-1 text-right font-medium">Gana</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-azul/10">
          {filas.map((f) => {
            const costo = promedio * f.factor
            return (
              <tr key={f.clave}>
                <td className="py-1.5">{f.nombre}</td>
                <td className="py-1.5 text-right">{f.factor === 1 ? '—' : f.factor.toLocaleString('es-CO') + ' ' + producto.unidadSimbolo}</td>
                <td className="py-1.5 text-right">{pesos(costo)}</td>
                <td className="py-1.5 text-right">{f.precio === null ? <span className="text-negro/55">Solo compra</span> : pesos(f.precio)}</td>
                <td className={'py-1.5 text-right ' + (f.precio !== null && f.precio < costo ? 'font-semibold text-morado' : '')}>
                  {f.precio === null || f.precio <= 0 ? '—' : pesos(f.precio - costo) + ' (' + Math.round(((f.precio - costo) / f.precio) * 100) + ' %)'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Cifra({ etiqueta, valor, ayuda }) {
  return (
    <div>
      <p className="text-xs text-negro/55">{etiqueta}</p>
      <p className="text-lg font-semibold">{valor}</p>
      {ayuda && <p className="text-xs font-semibold text-morado">{ayuda}</p>}
    </div>
  )
}
