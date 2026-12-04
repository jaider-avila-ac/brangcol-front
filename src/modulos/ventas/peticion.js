import { unidadesDe } from '../productos/unidadesMaterial'
import { cantidadLinea } from './calculos'
import { numero } from '../../config/calculo'

// Convierte las lineas de la pantalla en lo que espera el servidor
export function lineasAPeticion(lineas) {
  const resultado = []
  for (const l of lineas) {
    const linea = {
      cantidad: cantidadLinea(l),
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
      linea.descripcion = l.medida ? descripcionMedida(l) : l.en ? l.nombre + ' (' + numero(l.cantidad) + ' ' + textoUnidad(l) + ')' : l.nombre
      if (l.medida) {
        linea.ancho = l.medida.ancho === '' ? null : numero(l.medida.ancho)
        linea.alto = l.medida.alto === '' ? null : numero(l.medida.alto)
      }
    }
    if (linea.descripcion && l.detalle && l.detalle.trim()) {
      linea.descripcion += '\n' + l.detalle.trim()
    }
    if (!l.cotizacionLinea && l.materiales && l.materiales.length > 0) {
      linea.materiales = l.materiales.map((m) => ({ item: m.item, cantidad: numero(m.cantidad), en: m.en || null }))
    }
    resultado.push(linea)
  }
  return resultado
}

function textoUnidad(l) {
  const opcion = unidadesDe(l.unidadCodigo, l.unidad).find((o) => o[0] === l.en)
  return opcion ? opcion[1] : l.en.toLowerCase()
}

// Lo que ve el cliente: el producto con su medida
export function descripcionMedida(l) {
  const m = l.medida
  const ancho = m.ancho !== '' ? m.ancho : m.anchoFijo
  const partes = [l.nombre]
  if (ancho && m.alto !== '') {
    partes.push(Number(ancho) + ' x ' + Number(m.alto) + ' cm')
  } else if (m.alto !== '') {
    partes.push('largo ' + Number(m.alto) + ' cm')
  }
  return partes.join(' ')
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
