import { aUnidadBase } from '../productos/unidadesMaterial'
import { numero } from './calculos'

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

// Lo que se avisa antes de guardar: costo, ganancia, si queda por debajo del costo o con mucha rebaja
export function revisarPrecio(l, reglas) {
  const neto = numero(l.precio) * (1 - numero(l.descuento) / 100)
  const costo = costoLinea(l)
  const referencia = l.referencia === undefined || l.referencia === null ? null : Number(l.referencia)
  const resultado = { neto, costo, ganancia: null, porcentaje: null, bajoCosto: false, rebaja: null }
  if (costo !== null && costo > 0 && l.precio !== '') {
    resultado.ganancia = neto - costo
    resultado.porcentaje = neto > 0 ? Math.round(((neto - costo) / neto) * 100) : null
    resultado.bajoCosto = neto < costo
  }
  if (reglas && reglas.rebajaMaxima !== null && referencia && referencia > 0 && l.precio !== '') {
    const rebaja = ((referencia - neto) / referencia) * 100
    if (rebaja > Number(reglas.rebajaMaxima)) {
      resultado.rebaja = Math.round(rebaja)
    }
  }
  return resultado
}
