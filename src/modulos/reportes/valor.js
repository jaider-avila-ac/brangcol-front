import { cantidad, fecha, pesos } from '../../config/formato'

// Muestra un valor del informe segun el tipo de su columna
export function valorCelda(valor, tipo) {
  if (valor === null || valor === undefined) {
    return ''
  }
  if (tipo === 'DINERO') {
    return pesos(valor)
  }
  if (tipo === 'CANTIDAD') {
    return cantidad(valor)
  }
  if (tipo === 'FECHA') {
    const texto = String(valor)
    return /^\d{4}-\d{2}-\d{2}/.test(texto) ? fecha(texto) : texto
  }
  if (tipo === 'ENTERO') {
    return Number(valor).toLocaleString('es-CO')
  }
  return String(valor)
}

export function esNumero(tipo) {
  return tipo === 'DINERO' || tipo === 'CANTIDAD' || tipo === 'ENTERO'
}
