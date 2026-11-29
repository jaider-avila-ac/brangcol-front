import { aUnidadBase } from '../productos/unidadesMaterial'

// Calculos de la venta en pantalla, redondeados igual que la base de datos

export function numero(valor) {
  const n = Number(valor)
  return Number.isFinite(n) ? n : 0
}

export function redondear(valor) {
  return Math.round((valor + Number.EPSILON) * 100) / 100
}

// Cantidad en la unidad del precio: si se escribio en otra unidad (25 cm), pasada a la del producto (0,25 m)
export function cantidadLinea(linea) {
  return linea.en ? aUnidadBase(linea.cantidad, linea.en, linea.unidadCodigo) : numero(linea.cantidad)
}

export function valoresLinea(linea) {
  const subtotal = redondear(cantidadLinea(linea) * numero(linea.precio))
  const descuento = redondear((subtotal * numero(linea.descuento)) / 100)
  const impuesto = redondear(((subtotal - descuento) * numero(linea.tarifa)) / 100)
  return { subtotal, descuento, impuesto, total: redondear(subtotal - descuento + impuesto) }
}

export function totales(lineas) {
  let subtotal = 0
  let descuento = 0
  let impuesto = 0
  for (const l of lineas) {
    const v = valoresLinea(l)
    subtotal += v.subtotal
    descuento += v.descuento
    impuesto += v.impuesto
  }
  return {
    subtotal: redondear(subtotal),
    descuento: redondear(descuento),
    impuesto: redondear(impuesto),
    total: redondear(subtotal - descuento + impuesto),
  }
}

// El pago marcado como "el resto" toma lo que falta para completar el total
export function resolverPagos(pagos, total) {
  let otros = 0
  for (const p of pagos) {
    if (!p.resto) {
      otros += numero(p.valor)
    }
  }
  const resto = redondear(Math.max(total - otros, 0))
  const resueltos = []
  for (const p of pagos) {
    resueltos.push(p.resto ? { ...p, valor: String(resto) } : p)
  }
  return resueltos
}

export function sumaPagos(pagos) {
  let suma = 0
  for (const p of pagos) {
    suma += numero(p.valor)
  }
  return redondear(suma)
}
