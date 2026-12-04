// Numero escrito por el usuario; lo que no es numero cuenta como cero
export function numero(valor) {
  const n = Number(valor)
  return Number.isFinite(n) ? n : 0
}

// Redondeo a dos decimales (pesos)
export function redondear(valor) {
  return Math.round((valor + Number.EPSILON) * 100) / 100
}

// Reparte un valor entre documentos con saldo, en el orden en que llegan (los mas antiguos primero).
// Devuelve { codigo: 'valor aplicado' } con '' en los que no reciben nada
export function repartir(valor, pendientes) {
  const reparto = {}
  let restante = numero(valor)
  for (const p of pendientes) {
    const aplicar = redondear(Math.min(restante, Number(p.saldo)))
    reparto[p.codigo] = aplicar > 0 ? String(aplicar) : ''
    restante = redondear(restante - Math.max(aplicar, 0))
  }
  return reparto
}
