import { pesos } from '../../config/formato'

// Lo que cuesta frente a lo que se vende: el margen se calcula sobre el precio sin impuesto
export default function CostosProducto({ producto }) {
  const promedio = Number(producto.costoPromedio || 0)
  const ultimo = producto.ultimoCosto === null ? null : Number(producto.ultimoCosto)
  const precio = Number(producto.precioVenta || 0)
  const margen = precio > 0 && promedio > 0 ? ((precio - promedio) / precio) * 100 : null

  return (
    <section className="grid grid-cols-1 gap-4 border border-borde bg-superficie p-4 sm:grid-cols-3">
      <Cifra etiqueta={'Costo promedio por ' + producto.unidadSimbolo} valor={promedio > 0 ? pesos(promedio) : 'Sin costo aún'} />
      <Cifra etiqueta="Último costo de compra" valor={ultimo === null || ultimo === 0 ? 'Sin compras aún' : pesos(ultimo)} />
      <Cifra
        etiqueta="Margen sobre el precio"
        valor={margen === null ? '—' : margen.toFixed(1).replace('.', ',') + ' %'}
        ayuda={margen !== null && margen < 0 ? 'Se está vendiendo por debajo del costo' : null}
      />
    </section>
  )
}

function Cifra({ etiqueta, valor, ayuda }) {
  return (
    <div>
      <p className="text-xs text-suave">{etiqueta}</p>
      <p className="text-lg font-semibold">{valor}</p>
      {ayuda && <p className="text-xs font-semibold text-marca">{ayuda}</p>}
    </div>
  )
}
