import { aUnidadBase } from '../productos/unidadesMaterial'
import { numero } from '../../config/calculo'

// Costo por unidad de la linea: el del producto (o la pieza por medida) mas el material usado
function costoLinea(l) {
  let costo = null
  if (l.medida) {
    costo = l.medida.costoPieza === undefined ? null : l.medida.costoPieza
  } else if (l.manejaInventario && l.costoBase !== undefined) {
    costo = l.costoBase * (l.factor || 1)
  }
  const cantidad = numero(l.cantidad)
  let materiales = 0
  let conocidos = true
  for (const m of l.materiales || []) {
    if (m.costo === undefined || m.costo === null) {
      conocidos = false
    } else {
      materiales += aUnidadBase(m.cantidad, m.en, m.unidad) * Number(m.costo)
    }
  }
  if (materiales > 0 && cantidad > 0 && conocidos) {
    costo = (costo || 0) + materiales / cantidad
  }
  return costo
}

// Minimo por unidad de la linea: el del producto en proporcion a la presentacion (si no tiene precio propio),
// o el de la pieza por medida
function minimoLinea(l) {
  if (l.medida) {
    return l.medida.minimoPieza === undefined ? null : l.medida.minimoPieza
  }
  if (l.precioPropio || l.minimoBase === undefined || l.minimoBase === null) {
    return null
  }
  return l.minimoBase * (l.factor || 1)
}

// Lo que se avisa antes de guardar: costo, ganancia y si queda por debajo del costo o del minimo
export function revisarPrecio(l) {
  const neto = numero(l.precio) * (1 - numero(l.descuento) / 100)
  const costo = costoLinea(l)
  const minimo = minimoLinea(l)
  const resultado = { neto, costo, ganancia: null, porcentaje: null, bajoCosto: false, minimo, bajoMinimo: false }
  if (costo !== null && costo > 0 && l.precio !== '') {
    resultado.ganancia = neto - costo
    resultado.porcentaje = neto > 0 ? Math.round(((neto - costo) / neto) * 100) : null
    resultado.bajoCosto = neto < costo
  }
  if (minimo !== null && l.precio !== '') {
    resultado.bajoMinimo = neto < minimo
  }
  return resultado
}
