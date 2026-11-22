// Calculos de la compra en pantalla; la base de datos vuelve a calcular todo al registrar

function numero(valor) {
  const n = Number(valor)
  return Number.isFinite(n) ? n : 0
}

export function subtotalProducto(linea) {
  return numero(linea.cantidad) * numero(linea.costo)
}

export function impuestoProducto(linea) {
  return Math.round((subtotalProducto(linea) * numero(linea.tarifa)) / 100)
}

// Costo de una unidad base (una hoja) con el costo escrito por presentacion (una resma)
export function costoBase(linea) {
  const factor = numero(linea.factor) || 1
  return numero(linea.costo) / factor
}

export function impuestoGasto(gasto, impuestos) {
  const impuesto = impuestos.find((i) => i.codigo === gasto.impuesto)
  return impuesto ? Math.round((numero(gasto.valor) * numero(impuesto.tarifa)) / 100) : 0
}

export function totales(productos, gastos, impuestos) {
  let subtotal = 0
  let impuesto = 0
  for (const l of productos) {
    subtotal += subtotalProducto(l)
    impuesto += impuestoProducto(l)
  }
  for (const g of gastos) {
    subtotal += numero(g.valor)
    impuesto += impuestoGasto(g, impuestos)
  }
  return { subtotal, impuesto, total: subtotal + impuesto }
}

// Margen sobre el precio de venta (sin IVA)
export function margen(precio, costo) {
  const p = numero(precio)
  if (p <= 0) {
    return null
  }
  return ((p - numero(costo)) / p) * 100
}
