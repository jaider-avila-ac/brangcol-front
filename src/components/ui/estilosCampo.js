// Clases de los campos (texto, lista, fecha): una sola definicion para todo el programa
const BASE = 'border bg-lienzo text-sm outline-none hover:border-tinta/30 focus:border-acento'

const BORDE = ' border-tinta/15'

export const CAMPO = BASE + BORDE + ' px-3 py-2'

export const CAMPO_COMPACTO = BASE + BORDE + ' px-2 py-1.5'

export const CAMPO_MINI = BASE + BORDE + ' px-2 py-1'

// Campo con error: borde morado
export function campoConError(error, tamano = CAMPO) {
  return error ? tamano.replace(BORDE, ' border-acento') : tamano
}
