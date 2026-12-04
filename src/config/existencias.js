import { cantidad } from './formato'

// Cuanto hay, con su unidad: 875 hoja, 48,4 m. En materiales por medida (con decimales) es aproximado
export function textoExistencia(valor, unidad, aproximado) {
  return (aproximado ? 'aprox. ' : '') + cantidad(valor) + ' ' + unidad
}

// Si hay igual o menos que el minimo con el que se quiere aviso
export function porAcabarse(valor, minimo) {
  return minimo !== null && minimo !== undefined && valor !== null && valor !== undefined && Number(valor) <= Number(minimo)
}
