import { numero } from './calculos'

// Convierte las lineas de la pantalla en lo que espera el servidor
export function lineasAPeticion(lineas) {
  const resultado = []
  for (const l of lineas) {
    const linea = {
      cantidad: numero(l.cantidad),
      precio: l.precio === '' ? null : numero(l.precio),
      descuento: numero(l.descuento),
    }
    if (l.cotizacionLinea) {
      linea.cotizacionLinea = l.cotizacionLinea
    } else if (l.libre) {
      linea.descripcion = l.nombre
      linea.impuesto = l.impuesto || null
    } else {
      linea.item = l.item
      if (l.presentacion) {
        linea.presentacion = l.presentacion
      }
      linea.descripcion = l.nombre
    }
    resultado.push(linea)
  }
  return resultado
}

export function pagosAPeticion(pagos) {
  const resultado = []
  for (const p of pagos) {
    if (numero(p.valor) > 0) {
      resultado.push({ medio: p.medio, cuenta: p.cuenta || null, valor: numero(p.valor), referencia: p.referencia || null })
    }
  }
  return resultado
}
