// Un tope redondo por encima del valor mas alto, para las lineas guia
export function tope(maximo) {
  if (maximo <= 0) {
    return 1
  }
  const potencia = Math.pow(10, Math.floor(Math.log10(maximo)))
  const pasos = [1, 2, 2.5, 5, 10]
  for (const paso of pasos) {
    if (paso * potencia >= maximo) {
      return paso * potencia
    }
  }
  return 10 * potencia
}

// Valores cortos para los ejes: 1,2 M · 350 mil
export function corto(valor) {
  const n = Number(valor)
  if (Math.abs(n) >= 1000000) {
    return (Math.round(n / 100000) / 10).toLocaleString('es-CO') + ' M'
  }
  if (Math.abs(n) >= 1000) {
    return Math.round(n / 1000).toLocaleString('es-CO') + ' mil'
  }
  return n.toLocaleString('es-CO')
}
