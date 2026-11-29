import { unidadesDe } from '../productos/unidadesMaterial'
import { cantidadLinea, numero } from './calculos'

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
        linea.acabado = l.medida.acabado || null
      }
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

// Lo que ve el cliente: el producto con su medida y su acabado
export function descripcionMedida(l) {
  const m = l.medida
  const ancho = m.ancho !== '' ? m.ancho : m.anchoRollo
  const partes = [l.nombre]
  if (ancho && m.alto !== '') {
    partes.push(Number(ancho) + ' x ' + Number(m.alto) + ' cm')
  } else if (m.alto !== '') {
    partes.push('largo ' + Number(m.alto) + ' cm')
  }
  if (m.acabadoNombre) {
    partes.push(m.acabadoNombre.toLowerCase())
  }
  return partes.join(' ')
}

// La autorizacion de precio que se pidio para el documento (la lleva cualquiera de sus lineas)
export function autorizacionDe(lineas) {
  const conAutorizacion = lineas.find((l) => l.autorizacion)
  return conAutorizacion ? conAutorizacion.autorizacion : null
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
